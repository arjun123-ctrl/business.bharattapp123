"use client";

import BarChart from "@/app/components/BarChart";
import PieChart from "@/app/components/Piechart";
import SuperNavbar from "@/app/components/SuperNavBar";
import { useState } from "react";

export default function AnalyticsPage({data}) {
  // console.log(data['orders'])
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const handleStartDateChange = (e) => setStartDate(e.target.value);
  const handleEndDateChange = (e) => setEndDate(e.target.value);

  //order counts 
  const filteredOrders = data['orders'].filter(order =>
    (!startDate || new Date(order.order_date).setHours(0, 0, 0, 0) >= new Date(startDate).setHours(0, 0, 0, 0)) &&
    (!endDate || new Date(order.order_date).setHours(23, 59, 59, 999) <= new Date(endDate).setHours(23, 59, 59, 999))
  );
  const filteredUsers =  data['users'].filter(user =>
    user.type!="operations").filter(user =>
    (!startDate || new Date(user.date_created).setHours(0, 0, 0, 0) >= new Date(startDate).setHours(0, 0, 0, 0)) &&
    (!endDate || new Date(user.date_created).setHours(23, 59, 59, 999) <= new Date(endDate).setHours(23, 59, 59, 999))
  );
  

  const filteredProducts = data['products'].filter(product =>
    (!startDate || new Date(product.date_created).setHours(0, 0, 0, 0) >= new Date(startDate).setHours(0, 0, 0, 0)) &&
    (!endDate || new Date(product.date_created).setHours(23, 59, 59, 999) <= new Date(endDate).setHours(23, 59, 59, 999))
  );
  const operationCounts = filteredOrders.reduce((acc, order) => {
    acc[order.operation_name] = (acc[order.operation_name] || 0) + 1;
    return acc;
  }, {});

  const operationMoney = filteredOrders.reduce((acc,order)=>{
    acc[order.operation_name] = (acc[order.operation_name] || 0) + order.total_amount;
    return acc;
  },{});
 
  const totalMoney = filteredOrders.reduce((acc,order)=>{
    acc['total'] = (acc['total'] || 0) + order.total_amount;
    acc['paid'] = (acc['paid'] || 0) + order.paid_amount;
    acc['pending'] = (acc['pending'] || 0) + order.pending_amount;


    return acc;
  },{});
  console.log(totalMoney)
  const productCounts = filteredProducts.reduce((acc, product) => {
    acc[product.type] = (acc[product.type] || 0) + (1*product.quantity);
    return acc;
  }, {});

  // console.log(productCounts)

  const sourceCounts = filteredOrders.reduce((acc, order) => {
    if (order.order_source) {
      const source = order.order_source.trim().toLowerCase();
      acc[source] = (acc[source] || 0) + 1;
    }
    return acc;
  }, {});
  return (
    <div className="w-full h-full bg-black">
    <SuperNavbar/>
    <div id="maindiv" className="bg-black min-h-screen h-full w-full flex flex-col mt-10">
      <section id="date section" className="flex justify-between ml-10 items-center">
        <h2 className="text-2xl text-white font-bold">Analytics</h2>
       <div>
       <input
          type="date"
          value={startDate}
          onChange={handleStartDateChange}
          className="border border-gray-300 p-2"
        />
        <input
          type="date"
          value={endDate}
          onChange={handleEndDateChange}
          className="border border-gray-300 p-2"
        />
       </div>
       <div className="">
       <PieChart Amounts={Object.values(totalMoney)}/>
       </div>
      </section>
      <section id="data section " className="ml-10 mt-10 flex flex-wrap justify-between mr-10 text-white">
        <div className="flex flex-col justify-center items-center">
            <div className="font-bold text-lg">Total Orders</div>
            <div className="p-10 text-center border-2 border-yellow-300 rounded-lg">{filteredOrders.length}</div>
        </div>
        <div className="flex flex-col justify-center items-center">
            <div className="font-bold text-lg">Total Users</div>
            <div className="p-10 text-center border-2 border-yellow-300 rounded-lg">{filteredUsers.length}</div>
        </div>
        <div className="flex flex-col justify-center items-center">
            <div className="font-bold text-lg">Standee 1QR</div>
            <div className="p-10 text-center border-2 border-yellow-300 rounded-lg">{productCounts['standee1']}</div>
        </div>
        <div className="flex flex-col justify-center items-center">
            <div className="font-bold text-lg">Standee 2QR</div>
            <div className="p-10 text-center border-2 border-yellow-300 rounded-lg">{productCounts['standee2']}</div>
        </div>
        <div className="flex flex-col justify-center items-center">
            <div className="font-bold text-lg">Standee 3QR</div>
            <div className="p-10 text-center border-2 border-yellow-300 rounded-lg">{productCounts['standee3']}</div>
        </div>
        <div className="flex flex-col justify-center items-center">
            <div className="font-bold text-lg">Standee 4QR</div>
            <div className="p-10 text-center border-2 border-yellow-300 rounded-lg">{productCounts['standee4']}</div>
        </div>
        <div className="flex flex-col justify-center items-center">
            <div className="font-bold text-lg">Standee 5QR</div>
            <div className="p-10 text-center border-2 border-yellow-300 rounded-lg">{productCounts['standee5']}</div>
        </div>
        <div className="flex flex-col justify-center items-center">
            <div className="font-bold text-lg">Standee 3 Horrizontal</div>
            <div className="p-10 text-center border-2 border-yellow-300 rounded-lg">{productCounts['standee3h']}</div>
        </div>
        <div className="flex flex-col justify-center items-center">
            <div className="font-bold text-lg">Standee 4 Horrizontal</div>
            <div className="p-10 text-center border-2 border-yellow-300 rounded-lg">{productCounts['standee4h']}</div>
        </div>
        <div className="flex flex-col justify-center items-center">
            <div className="font-bold text-lg">Standee 5 Horrizontal</div>
            <div className="p-10 text-center border-2 border-yellow-300 rounded-lg">{productCounts['standee5h']}</div>
        </div>
        <div className="flex flex-col justify-center items-center">
            <div className="font-bold text-lg">vcard 1QR</div>
            <div className="p-10 text-center border-2 border-yellow-300 rounded-lg">{productCounts['vcard']}</div>
        </div>
        <div className="flex flex-col justify-center items-center">
            <div className="font-bold text-lg">vcard 2QR</div>
            <div className="p-10 text-center border-2 border-yellow-300 rounded-lg">{productCounts['vcard2']?productCounts['vcard2']:0}</div>
        </div>
        <div className="flex flex-col justify-center items-center">
            <div className=" font-bold text-lg">Businees Card</div>
            <div className="p-10 text-center border-2 border-yellow-300 rounded-lg">{productCounts['business']}</div>
        </div>
      </section>
      <section id="graph section" className="flex justify-between ml-10 mt-10 mr-10">
        <div className="flex w-full md:w-[40%]">
            <BarChart labels={Object.keys(operationMoney)} label={"Operation Sales"} dataSet={Object.values(operationMoney)}/>
        </div>
        <div className="flex w-[40%]">
        <BarChart labels={Object.keys(sourceCounts)} label={"Order Souces"} dataSet={Object.values(sourceCounts)}/>

        </div>
      </section>
    </div>
    </div>
  );
}
