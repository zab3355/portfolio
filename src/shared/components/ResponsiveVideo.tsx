import { Box } from '@mui/material';
import ReactPlayer from 'react-player/youtube';

interface ResponsiveVideoProps {
  url: string;
}

const youTubeId = (url: string) =>
  url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|watch\?v=|shorts\/))([\w-]{11})/)?.[1];

/**
 * A YouTube embed that fills its container at 16:9. It shows the video's
 * thumbnail until clicked, so nothing from YouTube loads (and no blank
 * player appears) until the visitor chooses to watch.
 */
const ResponsiveVideo = ({ url }: ResponsiveVideoProps) => {
  const id = youTubeId(url);
  const thumbnail = id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : true;

  return (
    <Box sx={{ position: 'relative', width: '100%', aspectRatio: '16 / 9', borderRadius: 2, overflow: 'hidden', backgroundColor: '#000' }}>
      <ReactPlayer
        url={url}
        light={thumbnail}
        playing
        controls
        width="100%"
        height="100%"
        style={{ position: 'absolute', inset: 0 }}
      />
    </Box>
  );
};

export default ResponsiveVideo;
