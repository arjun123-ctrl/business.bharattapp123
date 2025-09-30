import db from '@/app/lib/db';
import { NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';

export async function POST(request) {
  const { name, email, password, business_name, products, orderDate, orderSource,operation_name,total_amount,pending_amount,paid_amount,delivery_address } = await request.json();
  console.log(total_amount,paid_amount,pending_amount)
  const helperDictionary = {
    'standee1':"Standee 1 QR",
    'standee2':"Standee 2 QR",
    'standee3':"Standee 3 QR",
    'standee4':"Standee 4 QR",
    'standee5':"Standee 5 QR",
    'standee3h':"Standee 3 Horrizontal",
    'standee4h':"Standee 4 Horrizontal",
    'standee5h':"Standee 5 Horrizontal",
    'vcard':"V cards",
    'vcard2':"V card 2 QR",
    'business':"Business Card"
  }

  try {

    const query = 'INSERT INTO users (name, email, password, business_name) VALUES (?, ?, ?, ?)';
    const values = [name, email, password, business_name];
    const [result] = await db.execute(query, values);

    const userId = result.insertId;

// 1. Fetch the latest BT ID from the `orders` table
const [rows] = await db.execute(`
  SELECT id 
  FROM orders 
  WHERE id LIKE 'BT-%' 
  ORDER BY CAST(SUBSTRING(id, 4) AS UNSIGNED) DESC 
  LIMIT 1
`);

let nextNumber = 1235; // Default starting point
if (rows.length > 0) {
  const lastId = rows[0].id; // e.g., "BT-1293"
  const lastNumber = parseInt(lastId.replace("BT-", ""), 10);
  nextNumber = lastNumber + 1;
}

const customId = `BT-${nextNumber}`;

// 2. Insert using the generated BT ID
const query2 = `
  INSERT INTO orders (
    id, user_id, order_date, order_source, operation_name,
    total_amount, pending_amount, paid_amount, delivery_address
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`;

const values2 = [
  customId,
  userId,
  orderDate,
  orderSource,
  operation_name,
  total_amount,
  pending_amount,
  paid_amount,
  delivery_address,
];

const [result2] = await db.execute(query2, values2);

// 3. Access the custom BT ID
const orderId = customId;

  


    products.map(async (product) => {
      const productName = product['product_name']!=''?product['product_name']:`${business_name}-${helperDictionary[product['type']]}`
      if (product['type'] === "vcard") {
        const query = 'INSERT INTO product (user_id,type,product_name,order_id,date_created,quantity) VALUES (?,?,?,?,?,?)';
        const values = [userId, product['type'], productName,orderId,orderDate,product['quantity']];
        const [result2] = await db.execute(query, values);
        const productId = result2.insertId;
        //create a single url

        const urlId = uuidv4(); // Generate a unique text IDr
        const url = urlId; 

        // Insert each URL into the URLs table
        await db.execute('INSERT INTO urls (user_id, product_id, url, active) VALUES (?,?, ?, ?)', [
          userId,
          productId,
          url,
          true
        ]);
      } else if (product['type'] === "vcard2") {
        const query = 'INSERT INTO product (user_id,type,product_name,order_id,date_created,quantity) VALUES (?,?,?,?,?,?)';
        const values = [userId, product['type'], productName,orderId,orderDate,product['quantity']];
        const [result2] = await db.execute(query, values);
        const productId = result2.insertId;
        for (let i = 0; i < 2; i++) {
          const urlId = uuidv4(); // Generate a unique text IDr
          const url = urlId;

          // Insert each URL into the URLs table
          await db.execute('INSERT INTO urls (user_id, product_id, url, active) VALUES (?,?, ?, ?)', [
            userId,
            productId,
            url,
            true
          ]);
        }
      } 
      else if (product['type'] === "business") {
        //create a different type of url /service/business-profile?user=userid
        const query = 'INSERT INTO product (user_id,type,product_name,order_id,date_created,quantity) VALUES (?,?,?,?,?,?)';
        const values = [userId, product['type'], productName,orderId,orderDate,product['quantity']];
        const [result2] = await db.execute(query, values);
        const productId = result2.insertId;
        const url = `/service/business-profile?u=${userId}&p=${productId}&owner=${business_name}`
        await db.execute('INSERT INTO urls (user_id, product_id, url, active,redirect_url) VALUES (?,?, ?, ?,?)', [
          userId,
          productId,
          url,
          true,
          "Not applicable"
        ]);

        await db.execute('INSERT INTO business_profile (user_id, product_id, name) VALUES (?,?, ?)', [
          userId,
          productId,
          name
        ]);

      } else if (product['type'] === "other") {
        //dont know what to do
      } else {
        //this means the product is standee
        var qrCount = product['type'].substr(-1)

        if(qrCount === "h"){
          qrCount = parseInt(product['type'].substr(-2)[0])
        }else{
          qrCount = parseInt(qrCount)
        }
        // console.log(typeof qrCount)

        //Enter product data
        const query = 'INSERT INTO product (user_id,type,product_name,order_id,date_created,quantity) VALUES (?,?,?,?,?,?)';
        const values = [userId, product['type'], productName,orderId,orderDate,product['quantity']];
        const [result2] = await db.execute(query, values);
        const productId = result2.insertId;

        //map url count as per standee type
        for (let i = 0; i < qrCount; i++) {
          const urlId = uuidv4(); // Generate a unique text IDr
          const url = urlId;

          // Insert each URL into the URLs table
          await db.execute('INSERT INTO urls (user_id, product_id, url, active) VALUES (?,?, ?, ?)', [
            userId,
            productId,
            url,
            true
          ]);
        }
      }

      //add the record in orders table
    })

    return NextResponse.json({ message: 'User inserted successfully', id: userId });
  } catch (error) {
    console.error('Error inserting user:', error);
    return NextResponse.json({ error: 'Failed to insert user' }, { status: 500 });
  }
}

// Get user from MySQL or Redis cache
export async function GET(request) {
  if (request.headers.get('x-internal-api') !== process.env.INTERNAL_API_KEY) {
    return NextResponse.json({ message: 'Forbidden',status:403 });
  }
  try {
    // Check if users exist in Redis cache


    let usersData = [];

    // If not in cache, get all users from MySQL
    const [userRows] = await db.execute('SELECT * FROM users where type = ? and is_deleted = False order by id desc',['customer']);

    // Fetch URLs associated with each user
    usersData = await Promise.all(userRows.map(async (user) => {
      const [urlRows] = await db.execute('SELECT * FROM product WHERE user_id = ? and is_deleted = False order by id desc', [user.id]);
      const { password, ...userWithoutPassword } = user; 
      return {
        ...userWithoutPassword,
        urls: urlRows,
      };
    }));

    // Cache the result in Redis for future requests


    // console.log(usersData)

    return NextResponse.json(usersData);
  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 });
  }
}
