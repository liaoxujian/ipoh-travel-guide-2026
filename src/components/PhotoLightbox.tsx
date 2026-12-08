import React, { useEffect } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, History, X } from 'lucide-react';
import type { PhotoAsset } from '../types/trip';

interface PhotoLightboxProps {
  photos: PhotoAsset[];
  index: number;
  onChangeIndex: (next: number) => void;
  onClose: () => void;
}

export const PhotoLightbox: React.FC<PhotoLightboxProps> = ({
  photos,
  index,
  onChangeIndex,
  onClose,
}) => {
  const photo = photos[index];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onChangeIndex((index - 1 + photos.length) % photos.length);
      if (e.key === 'ArrowRight') onChangeIndex((index + 1) % photos.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, photos.length, onChangeIndex, onClose]);

  if (!photo) return null;

  return (
    <div className="lightbox-overlay" role="dialog" aria-modal="true" aria-label="高清图片预览">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div className="tabular" style={{ fontSize: 13, opacity: 0.85, fontWeight: 600 }}>
          {index + 1} / {photos.length}
          {photo.isHistoric && (
            <span
              style={{
                marginLeft: 8,
                padding: '2px 8px',
                borderRadius: 999,
                background: 'rgba(245, 158, 11, 0.25)',
                color: '#FDE68A',
                fontSize: 11,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <History size={12} /> 历史参考图{photo.sourceDate ? ` (${photo.sourceDate.slice(0, 4)})` : ''}
            </span>
          )}
        </div>
        <button
          onClick={onClose}
          aria-label="关闭预览"
          style={{
            width: 40,
            height: 40,
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.14)',
            color: '#FAF7F1',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <X size={20} />
        </button>
      </div>

      <div className="lightbox-stage">
        <img src={photo.src} alt={photo.caption} />
      </div>

      <div>
        <div style={{ fontSize: 14, lineHeight: 1.55, marginBottom: 8 }}>{photo.caption}</div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 8,
            fontSize: 11.5,
            opacity: 0.78,
          }}
        >
          <span>
            作者：{photo.author} · 许可：{photo.license}
            {photo.sourceDate ? ` · 拍摄/来源日：${photo.sourceDate}` : ''}
          </span>
          {photo.sourceUrl && (
            <a
              href={photo.sourceUrl}
              target="_blank"
              rel="noreferrer"
              style={{ color: '#93C5FD', display: 'inline-flex', alignItems: 'center', gap: 4 }}
            >
              查看原图出处 <ExternalLink size={12} />
            </a>
          )}
        </div>

        {photos.length > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginTop: 12 }}>
            <button
              onClick={() => onChangeIndex((index - 1 + photos.length) % photos.length)}
              style={{
                minHeight: 42,
                padding: '0 18px',
                borderRadius: 999,
                background: 'rgba(255,255,255,0.14)',
                color: '#FAF7F1',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 13,
              }}
            >
              <ChevronLeft size={16} /> 上一张
            </button>
            <button
              onClick={() => onChangeIndex((index + 1) % photos.length)}
              style={{
                minHeight: 42,
                padding: '0 18px',
                borderRadius: 999,
                background: 'rgba(255,255,255,0.14)',
                color: '#FAF7F1',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 13,
              }}
            >
              下一张 <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
