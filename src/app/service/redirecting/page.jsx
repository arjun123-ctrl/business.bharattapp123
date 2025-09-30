import { redirect } from "next/navigation";
import axios from "axios";

export default async function Redirect(context) {
    const { id,specialReview,uid } = context.searchParams; // Extract 'id' from the URL
    console.log(specialReview)
    if(specialReview){
      redirect(`/service/premium-review?id=${id}&uid=${uid}`)
    }
    console.log(id)
    // console.log("uuid",uid)
    // try{
      const res = await axios.get(`http://localhost:3000/api/redirection/${id}`);
      console.log("this is a id",id)
      redirect(res['data'])

    

    //make a cute 404 show here 
    //add additional details to show like qr might not be active
}
  