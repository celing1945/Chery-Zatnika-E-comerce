const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

let products = [
    {
        id: 1,
        name: "Nujabes Album",
        price: 4999,
        stock: 100
    },
    {
        id: 2,
        name: "CALL ME IF YOU GET LOST - Album by Tyler, The creator",
        price: 799,
        stock: 60
    },
    {
        id: 3,
        name: "Chromakopia - Album by Tyler, The Creator",
        price: 699,
        stock: 98
    },
    {
        id: 4,
        name: "Don't Be Dump - Album by A$AP Rocky",
        price: 349,
        stock: 76
    },
    {
        id: 5,
        name: "Igor - Album by Tyler, The Creator",
        price: 499,
        stock: 67
    },
    {
        id: 6,
        name: "Oh yeah? - Album by Steve Lacy",
        price: 299,
        stock: 300
    }
];

// Data pesanan sementara
let orders = [];

//get produk
app.get('/api/products', (req, res) => {
    res.json(products);
});

//get produk by id 
app.get("/api/product/:id",(req, res) =>{
    const product = products.find(
        (item) => item.id === Number(req.params.id)
    );
    if(!product){ // Diperbaiki dari productt ke product
        return res.status(404).json({
            message: "produk tidak ada"
        });
    }
    res.json(product);
});

//create order 
app.post('/api/orders',(req, res) => {
    const {customer, items} = req.body;
    if(!customer || !Array.isArray(items)||items.length === 0){
        return res.status(400).json({
            message: "data pesanan tidak lengkap"
        });
    }
    let total = 0;
    const orderItems = [];

    for(const item of items){
        const product = products.find( 
        (product) => product.id === Number(item.productId)
        );
        const quantity = Number(item.quantity);

        if(!product || quantity <= 0){ 
            return res.status(400).json({
                message: "produk atau jumlah barang kosong"
            });
        }
        if(product.stock < quantity){ 
            return res.status(400).json({
                message: `stok ${product.name} tidak mencukupi`
            });
        }
        orderItems.push({
            productId : product.id,
            name: product.name,
            price: product.price,
            quantity: quantity,
            subtotal: product.price * quantity
        });
        total += product.price * quantity;
    }
    //hapus stok setelah barang dibeli
    for(const item of orderItems){
        const product = products.find(
            (product) => product.id === item.productId
        );
        product.stock -= item.quantity;
    }
    const newOrder ={
        id: orders.length + 1,
        customer,
        items: orderItems,
        total,
        date: new Date().toISOString()
    };

    orders.push(newOrder);

    res.status(201).json({
        message: "order berhasil dibuat",
        order: newOrder
    });
});

//menampilkan semua order
app.get("/api/orders", (req, res)=> {
    res.json(orders);
});

app.listen(3000, () => {
    console.log("Server berjalan di port http://localhost:3000");
});