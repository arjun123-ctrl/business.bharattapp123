import db from "@/app/lib/db";
// import redisClient from "@/app/lib/redis"; //  Redis import commented

export async function GET(request, { params }) {
    const { id } = params; // Extract 'id' from the URL

    try {
        // Check Redis cache
        /*
        var cachedData = await redisClient.get(`url:${id}`);
        if (cachedData) {
            try {
                cachedData = JSON.parse(cachedData);
                await redisClient.set(`url:${id}`, JSON.stringify(cachedData)); 
                console.log("cached data url ", cachedData.app_name);
                return Response.json(cachedData.redirect_url); // You can use 307 for a temporary redirect
            } catch (e) {
                // fail silently
            }
        }
        */

        // If not in cache, query MySQL
        const [rows] = await db.execute('SELECT * FROM urls WHERE url = ?', [id]);
        const urlData = rows[0];

        if (!urlData) {
            return new Response('Not Found', { status: 404 });
        }

        const jdata = {
            redirect_url: urlData.redirect_url,
            user_id: urlData.user_id,
            app_name: urlData.app_name,
            product_id: urlData.product_id,
        };

        // Cache the result in Redis
        /*
        if (urlData.redirect_url != null) {
            await redisClient.set(`url:${id}`, JSON.stringify(jdata));
        */

        // Redirect to the fetched URL
        if (urlData.redirect_url != null) {
            return Response.json(urlData.redirect_url);
        } else {
            // Redirect to the 404 URL
            return Response.json("/service/page-not-found");
        }
    } catch (error) {
        console.error('Server error:', error);
        return new Response('Internal Server Error', { status: 500 });
    }
}