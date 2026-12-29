import { ArrowUpRight, HeartPulse } from 'lucide-react';
import { arrhythmiaSearchTerms, cardioCollections } from '@/lib/information-architecture.mjs';
import { href, pageById } from '@/lib/site';
import directory from '../../../content/arrhythmia.json';
import aliases from '../../../content/search-aliases.json';
import { Search } from './search';

export function HeartCollections() {
  return (
    <nav className="heart-collections" aria-label="심장·혈관 주제별 안내">
      <strong>
        <HeartPulse aria-hidden size={22} />
        심장·혈관
      </strong>
      {cardioCollections.map(({ id, title }) => (
        <a key={id} href={href(pageById(id)!.path)}>
          {title} <ArrowUpRight aria-hidden size={18} />
        </a>
      ))}
    </nav>
  );
}

export function ConductionDiagram() {
  const { src, width, height } = directory.image;
  return (
    <img
      className="rhythm-diagram"
      src={href(src)}
      width={width}
      height={height}
      alt="동방결절과 심실로 이어지는 전도계를 표시한 심장 모식도"
    />
  );
}

const shortcuts = [
  ['cardio-ventricular-fibrillation', '심실세동 응급 대처'],
  ['cardio-arrhythmia-tests', '부정맥 검사 안내'],
  ['cardio-sudden-cardiac-death-arrhythmias', '급사 위험 부정맥'],
  ['cardio-bradyarrhythmia', '느린 맥박의 종류'],
];

export function ArrhythmiaDirectory() {
  const items = directory.cards.map(({ id, number, group, term, question, keywords }) => {
    const page = pageById(id)!;
    return {
      title: page.title,
      description: question,
      category: group,
      guideRole: `${number}편 · ${term.split(' · ')[0]}`,
      exactTerms: arrhythmiaSearchTerms(id),
      url: href(page.path),
      text: keywords,
      aliases: aliases[id as keyof typeof aliases].join(' '),
    };
  });
  return (
    <div className="rhythm-directory">
      <nav className="rhythm-links" aria-label="부정맥 주요 안내">
        {shortcuts.map(([id, title]) => (
          <a key={id} href={href(pageById(id)!.path)}>
            {title}
            <ArrowUpRight size={16} aria-hidden />
          </a>
        ))}
      </nav>
      <Search
        items={items}
        label="질환명·증상·약어·편 번호로 찾기"
        placeholder="심방세동, 맥 빠짐, PVC, 016"
        filter
        resetLabel="초기화"
      />
    </div>
  );
}
