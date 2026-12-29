import { load } from 'cheerio';
import { ArrowUpRight } from 'lucide-react';
import { articleFragment } from '@/lib/article-fragment.mjs';
import { basePath, href, pageById, type Block, type Page } from '@/lib/site';
import catalog from '../../../content/cardiomyopathy.json';
import { CmFinder, CmPicture, CmVideo, CmPrint } from './cardiomyopathy-interactive';
import './cardiomyopathy.css';

export function CardiomyopathyDirectory({ page }: { page: Page }) {
  const cards = catalog.cards.map(({ id, image, abbreviation, keywords, summary }) => {
    const article = pageById(id)!;
    const sections = article.blocks.flatMap((block) => {
      if (!block.bodyHtml || !block.id) return [];
      const $ = load(block.bodyHtml, {}, false);
      // Keep the excerpt about the examination, without image credits or file actions.
      $('.source, .cm-file, .cm-plain').remove();
      $('td, th, p, span, h3, strong, div').after(' ');
      return [
        {
          id: block.id,
          heading: block.heading,
          keywords: (keywords as Record<string, string | undefined>)[block.id] ?? '',
          text: $.root().text().replace(/\s+/g, ' ').trim(),
        },
      ];
    });
    return {
      title: article.title,
      url: href(article.path),
      abbreviation,
      image: href(image),
      summary,
      sections,
    };
  });
  return (
    <div className="cm-directory">
      <CmFinder label={page.title} cards={cards} topics={catalog.topics} />
    </div>
  );
}

function Manuscript({ html }: { html: string }) {
  return html ? <div dangerouslySetInnerHTML={{ __html: html }} /> : null;
}

function SectionContents({ page, block }: { page: Page; block: Block }) {
  const { html } = articleFragment(block.bodyHtml!, basePath);
  if (!html.includes('<figure>')) return <Manuscript html={html} />;

  // Only the examination itself is interactive. Keep its position and caption in the manuscript.
  const $ = load(html, {}, false);
  const figure = $('figure');
  const title = figure.find('.cm-title').text();
  const caption = figure.find('figcaption').html()!;
  const image = figure.find('img');
  const video = figure.find('video');
  const media = {
    title,
    alt: image.attr('alt')!,
    src: image.attr('src')!,
    width: Number(image.attr('width')),
    height: Number(image.attr('height')),
  };
  const playback = catalog.playback;
  const key = (page.id + '#' + block.id) as keyof typeof playback;
  return (
    <>
      <Manuscript html={$.html(figure.prevAll().toArray().reverse())} />
      <figure className="cm-exam">
        <strong className="cm-title">{title}</strong>
        {video.length ? (
          <CmVideo
            {...media}
            movie={video.attr('src')!}
            poster={video.attr('poster')!}
            {...playback[key]}
          />
        ) : (
          <CmPicture {...media} plain={figure.find('.cm-plain').attr('href')} />
        )}
        <figcaption dangerouslySetInnerHTML={{ __html: caption }} />
      </figure>
      <Manuscript html={$.html(figure.nextAll().toArray())} />
    </>
  );
}

export function CardiomyopathyBody({ page, block }: { page: Page; block: Block }) {
  const card = block.id === 'p1' && catalog.cards.find((item) => item.id === page.id);
  return (
    <div className="article-manuscript cm-body">
      {block.id === 'p1' && (
        <nav aria-label="심근병증 안내" className="cm-back">
          <a href={href(pageById('cardio-cardiomyopathy')!.path)}>
            심근병증 목록과 검색 <ArrowUpRight size={16} />
          </a>
          <CmPrint />
        </nav>
      )}
      {card && (
        <img
          className="cm-intro-art"
          src={href(card.image)}
          alt={card.summary}
          width={220}
          height={228}
          loading="lazy"
        />
      )}
      <SectionContents page={page} block={block} />
    </div>
  );
}
