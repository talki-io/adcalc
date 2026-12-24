import { useState } from 'react';
import { Icon } from '@/shared/ui/Icon';
import { RichText } from '@/shared/ui/RichText';
import { Sheet } from '@/shared/ui/Sheet';
import styles from './glossary.module.css';
import { GLOSSARY } from './glossaryData';
import { searchGlossary } from './searchGlossary';

export function GlossaryPage() {
  const [query, setQuery] = useState('');
  const categories = searchGlossary(GLOSSARY, query);
  const total = categories.reduce((sum, category) => sum + category.entries.length, 0);

  return (
    <>
      <div className={styles.search}>
        <div className={styles.field}>
          <Icon name="search" size={17} strokeWidth={1.8} />
          <input
            type="search"
            aria-label="检索指标"
            placeholder="输入关键词，如 BECPA、千展、Cost Cap、加购"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <span role="status">{query.trim() ? `找到 ${total} 项指标` : `共 ${total} 项指标`}</span>
      </div>

      {total === 0 && (
        <p className={styles.empty}>
          没有匹配的指标。换个更短的关键词，或试试英文缩写，如 CPA、CTR。
        </p>
      )}

      {categories.map((category) => (
        <Sheet key={category.id} title={category.title} description={category.description}>
          <dl className={styles.list}>
            {category.entries.map((entry) => (
              <div key={entry.term} className={styles.entry}>
                <dt>
                  {entry.term}
                  <span lang="en">{entry.en}</span>
                </dt>
                <dd className={styles.formulas}>
                  {entry.formulas.map((formula) => (
                    <span key={formula}>{formula}</span>
                  ))}
                </dd>
                <dd>
                  <RichText text={entry.description} />
                </dd>
              </div>
            ))}
          </dl>
        </Sheet>
      ))}
    </>
  );
}
