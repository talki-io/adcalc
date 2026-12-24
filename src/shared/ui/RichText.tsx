/** 渲染只含 **加粗** 与 `代码` 两种标记的短文本 */
export function RichText({ text }: { text: string }) {
  return text.split(/(\*\*.+?\*\*|`.+?`)/).map((part, index) => {
    if (part.startsWith('**')) return <strong key={index}>{part.slice(2, -2)}</strong>;
    if (part.startsWith('`')) return <code key={index}>{part.slice(1, -1)}</code>;
    return part;
  });
}

export const stripMarkup = (text: string): string => text.replace(/\*\*|`/g, '');
