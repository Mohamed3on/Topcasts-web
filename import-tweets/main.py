import asyncio
import datetime
import json
import os
import urllib.parse

from twscrape import API

DAYS_TO_SEARCH = 14


def is_episode_url(url):
    return (
        "https://open.spotify.com/episode" in url
        or ("podcasts.apple.com" in url and "i=" in url)
    )


def simplify_tweet(tweet):
    expanded_urls = [link.url for link in tweet.links if is_episode_url(link.url)]

    if not expanded_urls:
        return None

    return {
        "expanded_urls": expanded_urls,
        "screen_name": tweet.user.username,
        "favorite_count": tweet.likeCount,
        "tweet_id": tweet.id_str,
        "tweet_text": tweet.rawContent,
        "created_at": tweet.date.isoformat(),
    }


async def main():
    api = API(
        os.path.join(os.path.dirname(__file__), "accounts.db"),
        proxy=os.environ.get("proxy"),
        raise_when_no_account=True,
    )
    await api.pool.add_account(
        "cookie_account",
        "unused",
        "unused",
        "unused",
        cookies=f"auth_token={os.environ['auth_token']}; ct0={os.environ['ct0']}",
    )

    since_date = (
        datetime.datetime.now() - datetime.timedelta(days=DAYS_TO_SEARCH)
    ).strftime("%Y-%m-%d")
    # One source per query: X search handles OR poorly.
    queries = [
        f"open.spotify.com/episode list:815723390048866304 min_faves:1 since:{since_date}",
        f"podcasts.apple.com list:815723390048866304 min_faves:1 since:{since_date}",
    ]

    parsed_tweets = {}

    for query in queries:
        count = 0
        async for tweet in api.search(query, limit=500, kv={"product": "Latest"}):
            count += 1
            simplified_tweet = simplify_tweet(tweet)
            if simplified_tweet and simplified_tweet["tweet_id"] not in parsed_tweets:
                parsed_tweets[simplified_tweet["tweet_id"]] = simplified_tweet
        print(f"{count} tweets for: {query}")

    print(f"Found {len(parsed_tweets)} tweets with episode links")

    parsed_tweets = sorted(
        parsed_tweets.values(),
        key=lambda tweet: tweet["created_at"],
        reverse=True,  # Most recent tweets first
    )

    url_to_tweets = {}

    for tweet in parsed_tweets:
        for url in tweet["expanded_urls"]:
            parsed_url = urllib.parse.urlparse(url)
            query = urllib.parse.parse_qs(parsed_url.query)
            if "i" in query:
                url = f"{parsed_url.scheme}://{parsed_url.netloc}{parsed_url.path}?i={query['i'][0]}"
            else:
                url = f"{parsed_url.scheme}://{parsed_url.netloc}{parsed_url.path}"

            if url not in url_to_tweets:
                url_to_tweets[url] = {"mentioned_by": set(), "tweets": []}

            screen_name = tweet["screen_name"]

            if screen_name not in url_to_tweets[url]["mentioned_by"]:
                url_to_tweets[url]["mentioned_by"].add(screen_name)
                url_to_tweets[url]["tweets"].append(tweet)

    for url in url_to_tweets:
        url_to_tweets[url]["mentioned_by"] = list(url_to_tweets[url]["mentioned_by"])

    sorted_url_to_tweets = {
        k: v
        for k, v in sorted(
            url_to_tweets.items(),
            key=lambda item: len(item[1]["mentioned_by"]),
            reverse=True,
        )
    }

    print(f"Found {len(sorted_url_to_tweets)} unique URLs")

    with open(os.path.join(os.path.dirname(__file__), "url_to_tweets.json"), "w") as f:
        json.dump(sorted_url_to_tweets, f, indent=4)


if __name__ == "__main__":
    asyncio.run(main())
