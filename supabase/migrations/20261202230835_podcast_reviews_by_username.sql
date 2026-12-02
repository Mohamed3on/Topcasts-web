-- get_podcast_reviews ranked one hardcoded user's podcasts and ignored
-- username_param, so every user's statistics page and podcast rank were that
-- user's. Rank the requested user's instead.
CREATE OR REPLACE FUNCTION public.get_podcast_reviews(username_param text)
RETURNS TABLE(id integer, podcast_name text, artist_name text, image_url text, likes_count bigint, dislikes_count bigint, review_difference bigint)
LANGUAGE plpgsql
AS $function$
BEGIN
    RETURN QUERY
       SELECT
            pod.id,
            pod.name,
            pod.artist_name,
            pod.image_url,
            COUNT(CASE WHEN per.review_type = 'like' THEN 1 END) AS likes_count,
            COUNT(CASE WHEN per.review_type = 'dislike' THEN 1 END) AS dislikes_count,
            COUNT(CASE WHEN per.review_type = 'like' THEN 1 END) - COUNT(CASE WHEN per.review_type = 'dislike' THEN 1 END) AS review_difference
      FROM profiles p
      INNER JOIN podcast_episode_review per ON p.id = per.user_id
      INNER JOIN episode_with_rating_data ed ON ed.id = per.episode_id
      INNER JOIN podcast pod ON pod.id = ed.podcast_id
      WHERE p.username = username_param
      GROUP BY  pod.id, pod.name, pod.image_url
      ORDER BY review_difference DESC;
END;
$function$;
