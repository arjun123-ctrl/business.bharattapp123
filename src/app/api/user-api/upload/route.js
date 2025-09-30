
import db from '@/app/lib/db';
import { uploadFileToS3 } from '@/app/util/s3Upload';
import { NextResponse } from 'next/server';


const updateProfileData = async (data) => {
  
  const { id, name, bio, profile_pic_url, cover_pic_url, links,number } = data;

  let query = 'UPDATE business_profile SET ';
  const values = [];

  if (profile_pic_url) {
    query += 'profile_pic_url = ?, ';
    values.push(profile_pic_url);
  }
  if (bio) {
    query += 'bio = ?, ';
    values.push(bio);
  }
  if (name) {
    query += 'name = ?, ';
    values.push(name);
  }
  if(number){
    query += 'number = ?, ';
    values.push(number);
  }
  if (cover_pic_url) {
    query += 'cover_pic_url = ?, ';
    values.push(cover_pic_url);
  }

  // Update social links
  Object.keys(links).forEach((key) => {
    if (links[key]) {
      query += `${key} = ?, `;
      values.push(links[key]);
    }
  });

  query = query.slice(0, -2) + ' WHERE id = ?';
  values.push(id);

  await db.execute(query, values);
};

export async function POST(req) {
    const form = await req.formData()
    // console.log(form)
    var profilePicUrl = null
    var coverPicUrl = null
  // Convert NextRequest to a Node.js request if needed
  const Profilefile = form.get("profilePicture");
  if(Profilefile){
    const Profilebuffer = Buffer.from(await Profilefile.arrayBuffer());
  const Profilefilename = Date.now() + Profilefile.name.replaceAll(" ", "_");
    profilePicUrl = await uploadFileToS3(Profilebuffer, Profilefilename);
  }

  const Coverfile = form.get("coverPhoto");
  
 if(Coverfile){
  const Coverbuffer = Buffer.from(await Coverfile.arrayBuffer());
  const Coverfilename = Date.now() + Coverfile.name.replaceAll(" ", "_");
   coverPicUrl = await uploadFileToS3(Coverbuffer,Coverfilename);

 }
  

  try {
  

    

    const socialLinksString = form.get("socialLinks");
    const socialLinks = JSON.parse(socialLinksString || '[]');

    // Filter out empty entries
    const filteredLinks = socialLinks.filter(link => link.platform && link.url);

    // Prepare the `links` object for the database update
    const links = {};
    filteredLinks.forEach((link, index) => {
      links[`link${index + 1}`] = link.url || null;
      links[`link${index + 1}_app`] = link.platform || null;
    });

    await updateProfileData({
      id: form.get('id'),
      number:form.get('number'),
      name: form.get('name'),
      bio: form.get('bio'),
      profile_pic_url: profilePicUrl,
      cover_pic_url: coverPicUrl,
      links,
    });

    return new Response(JSON.stringify({ message: 'Profile updated successfully!' }), { status: 200 });
  } catch (error) {
    console.log('Error updating profile data api:', error);
    return new Response(JSON.stringify({ message: 'Error updating profile data' }), { status: 500 });
  }
}
