import { useEffect, type CSSProperties } from 'react';
import { HashRouter, Navigate, NavLink, Route, Routes, useLocation } from 'react-router';
import { APP_NAME } from '@/config/app';
import { ThemeSwitch } from '@/features/appearance/ThemeSwitch';
import { WorkspaceActions } from '@/features/workspace/WorkspaceActions';
import { cx } from '@/shared/ui/cx';
import { Icon } from '@/shared/ui/Icon';
import { useWorkspaceStore } from '@/store/workspaceStore';
import styles from './App.module.css';
import { BrandMark } from './BrandMark';
import { ROUTES, type AppRoute } from './routes';
import { Toaster } from './Toaster';
import { useApplyTheme } from './useApplyTheme';

/** 使用 hash 路由，部署到任意静态托管都不需要配置重写规则 */
export function App() {
  useApplyTheme();

  return (
    <HashRouter>
      <Header />
      <main className={styles.main}>
        <Routes>
          {ROUTES.map((route) => (
            <Route
              key={route.path}
              path={route.path}
              element={<Page key={route.path} route={route} />}
            />
          ))}
          <Route path="*" element={<Navigate to={ROUTES[0]!.path} replace />} />
        </Routes>
      </main>
      <Toaster />
    </HashRouter>
  );
}

function Header() {
  const { pathname } = useLocation();
  const index = Math.max(
    0,
    ROUTES.findIndex((route) => route.path === pathname),
  );

  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <span className={styles.brand}>
          <BrandMark />
          {APP_NAME}
        </span>
        <nav
          className={styles.nav}
          aria-label="测算模块"
          style={{ '--count': ROUTES.length, '--index': index } as CSSProperties}
        >
          <span className={styles.thumb} aria-hidden="true" />
          {ROUTES.map((route) => (
            <NavLink
              key={route.path}
              to={route.path}
              className={({ isActive }) => cx(styles.link, isActive && styles.active)}
            >
              <Icon name={route.icon} size={22} />
              {route.label}
            </NavLink>
          ))}
        </nav>
        <div className={styles.actions}>
          <WorkspaceActions />
          <ThemeSwitch />
        </div>
      </div>
    </header>
  );
}

function Page({ route }: { route: AppRoute }) {
  const saved = useWorkspaceStore((state) => state.saved);

  useEffect(() => {
    document.title = `${route.title} · ${APP_NAME}`;
  }, [route.title]);

  return (
    <div className={styles.page}>
      <div className={styles.pageHead}>
        <div>
          <h1>{route.title}</h1>
          <p>{route.description}</p>
        </div>
        {route.editable && (
          <div className={styles.status}>
            <span>
              <i className={styles.swatch} aria-hidden="true" />
              蓝色框可以修改，结果实时更新
            </span>
            {saved ? (
              <span className={styles.saved}>
                <Icon name="check" size={14} strokeWidth={2.4} />
                已自动保存在此浏览器
              </span>
            ) : (
              <span className={styles.unsaved}>
                浏览器拒绝了本地存储，刷新后修改会丢失，请先导出配置
              </span>
            )}
          </div>
        )}
      </div>
      {route.element}
    </div>
  );
}
