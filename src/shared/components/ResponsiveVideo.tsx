import { useState } from 'react';
import { Box, ButtonBase } from '@mui/material';
import { styled } from '@mui/material/styles';
import PlayArrowRounded from '@mui/icons-material/PlayArrowRounded';

interface ResponsiveVideoProps {
  url: string;
  title?: string;
}

const youTubeId = (url: string) =>
  url.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:embed\/|watch\?v=|shorts\/))([\w-]{11})/)?.[1];

const Frame = styled(Box)({
  position: 'relative',
  width: '100%',
  aspectRatio: '16 / 9',
  borderRadius: 8,
  overflow: 'hidden',
  backgroundColor: '#000',
});

const Fill = { position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 } as const;

const PlayButton = styled(ButtonBase)(({ theme }) => ({
  ...Fill,
  backgroundSize: 'cover',
  backgroundPosition: 'center',
  '& .play': {
    width: 72,
    height: 72,
    borderRadius: '50%',
    display: 'grid',
    placeItems: 'center',
    color: '#fff',
    backgroundColor: theme.palette.custom.orangePalette.background,
    boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
    transition: 'transform 0.2s ease',
  },
  '&:hover .play, &:focus-visible .play': { transform: 'scale(1.08)' },
}));

/**
 * A YouTube video at 16:9. It shows the thumbnail until clicked, then swaps in
 * a plain privacy-enhanced embed. No YouTube script is loaded by the page, so
 * playback also works when content blockers stop YouTube's player API.
 */
const ResponsiveVideo = ({ url, title = 'Video' }: ResponsiveVideoProps) => {
  const [playing, setPlaying] = useState(false);
  const id = youTubeId(url);

  if (!id) {
    return (
      <Frame>
        <iframe src={url} title={title} style={Fill} allowFullScreen />
      </Frame>
    );
  }

  return (
    <Frame>
      {playing ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`}
          title={title}
          style={Fill}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      ) : (
        <PlayButton
          aria-label={`Play video: ${title}`}
          onClick={() => setPlaying(true)}
          sx={{ backgroundImage: `url(https://i.ytimg.com/vi/${id}/hqdefault.jpg)` }}
        >
          <span className="play">
            <PlayArrowRounded sx={{ fontSize: 44 }} />
          </span>
        </PlayButton>
      )}
    </Frame>
  );
};

export default ResponsiveVideo;
