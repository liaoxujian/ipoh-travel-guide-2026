import { Copy, Image, UserRound } from 'lucide-react';
import { useRef } from 'react';
import { copyToClipboard } from '../utils/maps';
import { PHOTO_PROMPTS } from './photoPrompts';
import './photo-prompts.css';

type Preset = (typeof PHOTO_PROMPTS)[number];

function PromptCard({ preset, onToast }: { preset: Preset; onToast: (message: string) => void }) {
  const details = useRef<HTMLDetailsElement>(null);
  const Icon = preset.id === 'landscape' ? Image : UserRound;

  async function copyPrompt() {
    if (await copyToClipboard(preset.prompt)) {
      onToast(`已复制：${preset.title}`);
      return;
    }
    if (details.current) details.current.open = true;
    onToast('剪贴板暂不可用，可以在下方长按复制。');
  }

  return (
    <article className={`photo-prompt-card photo-prompt-card--${preset.id}`}>
      <div className="photo-prompt-heading">
        <span className="photo-prompt-icon"><Icon size={21} aria-hidden="true" /></span>
        <div>
          <h2>{preset.title}</h2>
          <p>{preset.description}</p>
        </div>
      </div>
      <button type="button" className="action-btn primary photo-prompt-copy" onClick={copyPrompt}>
        <Copy size={16} aria-hidden="true" /> {preset.copyLabel}
      </button>
      <details ref={details} className="photo-prompt-details">
        <summary>查看完整提示词</summary>
        <pre>{preset.prompt}</pre>
      </details>
    </article>
  );
}

export function PhotoPromptsView({ onToast }: { onToast: (message: string) => void }) {
  return (
    <section className="section photo-prompts" aria-labelledby="photo-prompts-title">
      <h1 id="photo-prompts-title">旅拍修图</h1>
      <p className="photo-prompts-intro">上传原图到 ChatGPT Images 2.6，再粘贴提示词。想单独改哪里，就在最后补一句。</p>
      {PHOTO_PROMPTS.map(preset => <PromptCard key={preset.id} preset={preset} onToast={onToast} />)}
    </section>
  );
}
