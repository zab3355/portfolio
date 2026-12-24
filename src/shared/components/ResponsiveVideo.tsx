import { Box } from '@mui/material';
import ReactPlayer from 'react-player/youtube';

interface ResponsiveVideoProps {
  url: string;
}

/** A YouTube embed that fills its container's width at a 16:9 ratio. */
const ResponsiveVideo = ({ url }: ResponsiveVideoProps) => (
  <Box sx={{ position: 'relative', width: '100%', aspectRatio: '16 / 9', borderRadius: 2, overflow: 'hidden' }}>
    <ReactPlayer url={url} width="100%" height="100%" controls style={{ position: 'absolute', inset: 0 }} />
  </Box>
);

export default ResponsiveVideo;
