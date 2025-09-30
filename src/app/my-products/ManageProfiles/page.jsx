import { headers } from "next/headers";
import axios from "axios";
import EditProfiles from "./EditProfile";
export const revalidate = 10;
export default async function Home(params) {
    // const headersList = headers();
    // const user_id = headersList.get("bharattapp_id");
    const uid = params['searchParams']['u']
    const pid = params['searchParams']['p']

    const res = await axios.post('http://localhost:3000/api/user-api/get-profiles',{
        uid,pid
    })
   
    return(
        <EditProfiles data={res['data']['profile'][0]}/>
    )
}