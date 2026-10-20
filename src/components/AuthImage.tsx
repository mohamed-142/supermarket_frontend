import { useEffect, useState } from 'react';
import client from '../api/client';

interface Props {
  /** API path of the image, e.g. /suppliers/4/image. */
  path: string;
  alt: string;
  className?: string;
}

/**
 * Photos are served to signed-in users only, so a plain <img src> cannot load them: the image is fetched
 * with the sign-in token and shown from memory. While loading, or if it fails, a grey box keeps its place.
 */
export default function AuthImage({ path, alt, className = '' }: Props) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    let objectUrl: string | null = null;
    let cancelled = false;
    client.get<Blob>(path, { responseType: 'blob' })
      .then((res) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(res.data);
        setUrl(objectUrl);
      })
      .catch(() => setUrl(null));
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [path]);

  return url
    ? <img src={url} alt={alt} className={className} />
    : <div role="img" aria-label={alt} className={`bg-gray-100 ${className}`} />;
}
