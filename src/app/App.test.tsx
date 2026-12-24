import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { THEME_STORAGE_KEY } from '@/config/app';
import { DEFAULT_WORKSPACE } from '@/config/defaults';
import { useThemeStore } from '@/store/themeStore';
import { useWorkspaceStore } from '@/store/workspaceStore';
import indexHtml from '../../index.html?raw';
import { App } from './App';

const open = (path: string) => {
  window.location.hash = path;
  render(<App />);
  return userEvent.setup();
};

const retype = async (user: ReturnType<typeof userEvent.setup>, label: string, value: string) => {
  const input = screen.getByLabelText(label);
  await user.clear(input);
  if (value) await user.type(input, value);
  return input;
};

beforeEach(() => {
  useWorkspaceStore.getState().resetAll();
  useThemeStore.getState().setMode('system');
});

it('未知地址回到第一个模块，导航可以切换', async () => {
  const user = open('#/nowhere');
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('SKU 利润与竞价阶梯');
  await user.click(screen.getByRole('link', { name: 'CPC 敏感度' }));
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('CPC 敏感度推演');
});

it('修改 SKU 售价后，利润表与竞价阶梯同时更新', async () => {
  const user = open('#/sku');
  await retype(user, 'SKU-A 售价', '50');

  // 保本 CPA = 50 − 20/6.7 − 38/6.7 − (50 × 2.9% + 0.3) = 39.59
  const ladder = screen.getByRole('region', { name: 'Meta 竞价阶梯' });
  const row = within(ladder).getByText('SKU-A').closest('tr')!;
  expect(within(row).getByText('$39.59')).toBeInTheDocument();
  expect(within(row).getByText('$37.60')).toBeInTheDocument();
});

it('概览随表格输入更新', async () => {
  const user = open('#/sku');
  const overview = screen.getByLabelText('SKU 概览');
  expect(within(overview).getByText('5 / 5')).toBeInTheDocument();
  // 保本 CPA 27.94，花到 40 即每单亏 12.06
  await retype(user, 'SKU-A 实际 CPA', '40');
  expect(within(overview).getByText('4 / 5')).toBeInTheDocument();
  expect(within(overview).getByText('-$12.06')).toBeInTheDocument();
});

it('编辑时保留清空状态，离开后显示实际参与计算的值', async () => {
  const user = open('#/funnel');
  const input = await retype(user, '汇率', '');
  expect(input).toHaveValue(null);
  await user.tab();
  expect(input).toHaveValue(7.2);
});

describe('定价方案对比', () => {
  it('千展与 CPC 双向换算', async () => {
    const user = open('#/funnel');
    const [name] = [DEFAULT_WORKSPACE.scenarios[0]!.name];
    await retype(user, `${name} 千展`, '60');
    expect(screen.getByLabelText(`${name} CPC`)).toHaveValue(2);
    await retype(user, `${name} CPC`, '1');
    expect(screen.getByLabelText(`${name} 千展`)).toHaveValue(30);
  });
});

it('新增方案后滚动到新方案所在的最后一列，删除方案不改变滚动位置', async () => {
  const user = open('#/funnel');
  const scroller = screen.getByRole('region', { name: '定价方案对比' });
  Object.defineProperty(scroller, 'scrollWidth', { value: 1600 });

  await user.click(screen.getByRole('button', { name: '新增方案' }));
  expect(screen.getByLabelText('方案 6：自定义单件 客单价')).toBeInTheDocument();
  expect(scroller.scrollLeft).toBe(1600);

  scroller.scrollLeft = 200;
  await user.click(screen.getByRole('button', { name: '删除 方案 6：自定义单件' }));
  expect(scroller.scrollLeft).toBe(200);
});

describe('列表分页', () => {
  const addRows = async (
    user: ReturnType<typeof userEvent.setup>,
    button: string,
    count: number,
  ) => {
    for (let i = 0; i < count; i += 1) {
      await user.click(screen.getByRole('button', { name: button }));
    }
  };

  it('新增 SKU 超出一页时翻到新行，竞价阶梯同步翻页，删空后退回上一页', async () => {
    const user = open('#/sku');
    await addRows(user, '新增 SKU', 1);
    expect(screen.queryByRole('navigation', { name: /分页/ })).not.toBeInTheDocument();

    await addRows(user, '新增 SKU', 1);
    expect(screen.getByLabelText('SKU-7 售价')).toBeInTheDocument();
    expect(screen.queryByLabelText('SKU-A 售价')).not.toBeInTheDocument();
    expect(screen.getAllByText('第 7–7 行，共 7 行')).toHaveLength(2);

    const ladder = screen.getByRole('region', { name: 'Meta 竞价阶梯' });
    expect(within(ladder).getByText('SKU-7')).toBeInTheDocument();
    const ladderPager = screen.getByRole('navigation', { name: 'Meta 竞价阶梯 分页' });
    await user.click(within(ladderPager).getByRole('button', { name: '上一页' }));
    expect(screen.getByLabelText('SKU-A 售价')).toBeInTheDocument();
    expect(within(ladder).getByText('SKU-A')).toBeInTheDocument();

    await user.click(within(ladderPager).getByRole('button', { name: '第 2 页' }));
    await user.click(screen.getByRole('button', { name: '删除 SKU-7' }));
    expect(screen.getByLabelText('SKU-A 售价')).toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: /分页/ })).not.toBeInTheDocument();
  });

  it.each([
    ['#/funnel', '新增一行', 9, '单品快速测算 分页', '第 11 行 客单价'],
    ['#/cpc', '新增流量档位', 5, '不同 CPC 下的转化门槛 分页', '新流量档位 CPC'],
    ['#/diagnosis', '新增广告组', 7, '广告组实测诊断 分页', '新广告组 已花费'],
  ])('%s 第 11 行显示在第 2 页', async (path, button, count, pager, field) => {
    const user = open(path);
    await addRows(user, button, count);
    expect(
      within(screen.getByRole('navigation', { name: pager })).getByText('第 11–11 行，共 11 行'),
    ).toBeInTheDocument();
    expect(screen.getAllByLabelText(field)).toHaveLength(1);
  });
});

it('盯盘诊断随对照方案变化', async () => {
  const user = open('#/diagnosis');
  expect(screen.getAllByText('加购成本在保本线内，等待出单').length).toBeGreaterThan(0);
  await user.selectOptions(screen.getByLabelText('对照方案'), '0');
  expect(screen.getAllByText('加购成本超过保本线，有亏损风险').length).toBeGreaterThan(0);
});

describe('外观', () => {
  it('手动选择后固定外观并记住，选回跟随系统则清除', async () => {
    const user = open('#/sku');
    const root = document.documentElement;
    expect(screen.getByRole('radio', { name: '跟随系统' })).toBeChecked();
    expect(root).not.toHaveAttribute('data-theme');

    await user.click(screen.getByRole('radio', { name: '深色' }));
    expect(root).toHaveAttribute('data-theme', 'dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');

    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('radio', { name: '浅色' })).toBeChecked();
    expect(root).toHaveAttribute('data-theme', 'light');

    await user.click(screen.getByRole('radio', { name: '跟随系统' }));
    expect(root).not.toHaveAttribute('data-theme');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
  });

  it('恢复默认数据不影响外观', async () => {
    const user = open('#/sku');
    await user.click(screen.getByRole('radio', { name: '深色' }));
    useWorkspaceStore.getState().resetAll();
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
  });

  it('首屏脚本读取的存储键与配置一致', () => {
    expect(indexHtml).toContain(`localStorage.getItem('${THEME_STORAGE_KEY}')`);
  });
});

describe('配置管理', () => {
  it('确认后才恢复默认数据', async () => {
    const user = open('#/sku');
    await retype(user, 'SKU-A 售价', '99');
    await user.click(screen.getByRole('button', { name: '恢复默认' }));
    const dialog = screen.getByRole('dialog');

    await user.click(within(dialog).getByRole('button', { name: '取消' }));
    expect(screen.getByLabelText('SKU-A 售价')).toHaveValue(99);

    await user.click(screen.getByRole('button', { name: '恢复默认' }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: '恢复默认' }));
    expect(screen.getByLabelText('SKU-A 售价')).toHaveValue(38);
  });

  it('导入有效配置；无效文件给出原因且不改动数据', async () => {
    const user = open('#/sku');
    const input = screen.getByLabelText('选择配置文件');
    const file = (content: string) =>
      new File([content], 'config.json', { type: 'application/json' });

    await user.upload(
      input,
      file(JSON.stringify({ skuRows: [{ ...DEFAULT_WORKSPACE.skuRows[0], name: '导入的 SKU' }] })),
    );
    expect(await screen.findByText('配置已导入')).toBeInTheDocument();
    expect(screen.getByLabelText('导入的 SKU 售价')).toBeInTheDocument();

    await user.upload(input, file('not json'));
    expect(await screen.findByText('没有导入：文件不是有效的 JSON')).toBeInTheDocument();
    expect(screen.getByLabelText('导入的 SKU 售价')).toBeInTheDocument();
  });

  it('导出当前配置', async () => {
    const user = open('#/sku');
    const createObjectURL = vi.fn((_blob: Blob) => 'blob:x');
    Object.assign(URL, { createObjectURL, revokeObjectURL: vi.fn() });
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    await user.click(screen.getByRole('button', { name: '导出配置' }));
    expect(JSON.parse(await createObjectURL.mock.calls[0]![0].text())).toEqual(DEFAULT_WORKSPACE);
  });
});
