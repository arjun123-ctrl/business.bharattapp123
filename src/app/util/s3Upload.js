// utils/s3Upload.js

import AWS from 'aws-sdk';

// Configure AWS S3
const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION,
});

const uploadFileToS3 = async (file, folderName) => {


  const params = {
    Bucket: process.env.S3_BUCKET_NAME,
    Key: `${folderName}`, // Add file name
    Body: file,
    ContentType: 'image/jpeg', // Adjust this based on your file type
  };

  try {
    const uploadResult = await s3.upload(params).promise();
    return uploadResult.Location; // S3 URL
  } catch (error) {
    console.log('Error uploading file: ', error);
    throw error;
  }
};

module.exports = { uploadFileToS3 };
