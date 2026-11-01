// Description comes from trusted podcast RSS feeds stored in our database

// Feeds often link to "ExpressVPN.com/ROGAN" without a scheme, which browsers
// and crawlers resolve relative to the episode URL.
const absolutizeLinks = (html: string) =>
  html.replace(/href=(["'])(?=\w)(?![a-z][\w+.-]*:)/gi, 'href=$1https://');

export const EpisodeDescription = ({
  description,
}: {
  description: string;
}) => {
  if (!description) return null;

  return (
    <div
      className="[overflow-wrap:anywhere] [&_iframe]:max-w-full [&_img]:h-auto [&_img]:max-w-full"
      dangerouslySetInnerHTML={{ __html: absolutizeLinks(description) }}
    />
  );
};

export default EpisodeDescription;
