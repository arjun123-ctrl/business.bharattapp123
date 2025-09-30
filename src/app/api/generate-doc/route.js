import fs from 'fs';

export async function POST(request) {
  const { name, mobile, address, id } = await request.json();

  try {
    // Basic HTML template with placeholders
    const htmlTemplate = `
      <html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>A6 Order Template</title>
    <style>
    
@page {
    size: A6;
    margin: 10mm;
}

body {
    font-family: Arial, sans-serif;
    margin: 0;
    padding: 0;
    background-color: #f9f9f9;
    color: #333;
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100vh;
}

.a6-container {
    width: 94mm; /* Slightly smaller than A6 width to account for margins */
    height: 134mm; /* Slightly smaller than A6 height to account for margins */
    padding: 10mm;
    background: #fff;
    border: 1px solid #ddd;
    border-radius: 5px;
    box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
    box-sizing: border-box;
}

.section {
    margin-bottom: 20px;
}

h2 {
    margin-bottom: 10px;
    color: #555;
}

p {
    margin: 5px 0;
    line-height: 1.4;
}

hr {
  border: none;
  border-top: 1px dotted #000;
  color: #fff;
  background-color: #fff;
  height: 1px;
  
}

#address {
padding : 2px;
border : 2px solid;
}
</style>
</head>
<body>
    <div class="a6-container">
        <div class="section">
            <h2>TO,</h2>
            <p><strong>Name:</strong> <U>${name}</U></p>
            <p><strong>Mobile:</strong> <U>${mobile}</U></p>
            <div id="address"><p align="center"><strong>Customer Address:</strong></p>
            <p>${address}</p></div>
        </div>
        <hr>
        <div class="section">
            <h2>FROM,</h2>
            <p><strong>Bharattapp</strong></p>
            <p>G-incube, Gwalior Smart City Office,</p>
            <p>Baijatal, Gwalior (M.P)</p>
            <p><strong>Phone:</strong> +91 9893633808</p>
            <p><strong>Pin:</strong> 474002</p>
        </div>
    </div>
</body>
</html>
    `;

    // Return HTML as the response
    return new Response(htmlTemplate, {
      status: 200,
      headers: {
        'Content-Type': 'text/html',
      },
    });
  } catch (error) {
    console.error('Error generating document:', error);
    return new Response('Error generating document', { status: 500 });
  }
}
