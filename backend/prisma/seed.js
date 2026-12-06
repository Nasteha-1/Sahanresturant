import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();

const slugify = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const categories = [
  {
    name: 'Breakfast',
    description: 'Start your morning with our freshly prepared breakfast plates.',
    imageUrl:
      'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?auto=format&fit=crop&w=1200&q=80',
    sortOrder: 1,
  },
  {
    name: 'Lunch',
    description: 'Hearty midday meals crafted with fresh, local ingredients.',
    imageUrl:
      'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1200&q=80',
    sortOrder: 2,
  },
  {
    name: 'Dinner',
    description: 'Elegant evening dining with rich flavours and generous portions.',
    imageUrl:
      'https://images.unsplash.com/photo-1600891964092-4316c288032e?auto=format&fit=crop&w=1200&q=80',
    sortOrder: 3,
  },
  {
    name: 'Traditional Somali Food',
    description: 'Authentic Somali recipes passed down through generations.',
    imageUrl:
      'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=1200&q=80',
    sortOrder: 4,
  },
  {
    name: 'Fast Food',
    description: 'Crowd favourites served hot and fast.',
    imageUrl:
      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1200&q=80',
    sortOrder: 5,
  },
  {
    name: 'Desserts',
    description: 'Sweet finishes made in-house every day.',
    imageUrl:
      'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1200&q=80',
    sortOrder: 6,
  },
  {
    name: 'Drinks',
    description: 'Fresh juices, smoothies, coffee and traditional teas.',
    imageUrl:
      'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=1200&q=80',
    sortOrder: 7,
  },
];

const foods = [
  // Breakfast
  {
    name: 'Golden Buttermilk Pancakes',
    category: 'Breakfast',
    price: 9.5,
    description:
      'Fluffy stack of buttermilk pancakes served with maple syrup, fresh berries and whipped butter.',
    imageUrl:
      'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&w=1000&q=80',
    featured: true,
    availableQuantity: 25,
  },
  {
    name: 'Avocado Toast Deluxe',
    category: 'Breakfast',
    price: 8.0,
    description:
      'Toasted sourdough topped with smashed avocado, poached egg, chilli flakes and micro herbs.',
    imageUrl:
      'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=1000&q=80',
    availableQuantity: 30,
  },
  {
    name: 'Full English Breakfast',
    category: 'Breakfast',
    price: 12.5,
    description:
      'Eggs, beef sausage, crispy bacon, grilled tomato, baked beans and toasted bread.',
    imageUrl:
      'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?auto=format&fit=crop&w=1000&q=80',
    availableQuantity: 20,
  },
  {
    name: 'Cheese & Herb Omelette',
    category: 'Breakfast',
    price: 7.5,
    description:
      'Three-egg omelette folded with cheddar, spinach, peppers and fresh herbs.',
    imageUrl:
      'https://images.unsplash.com/photo-1510693206972-df098062cb71?auto=format&fit=crop&w=1000&q=80',
    availableQuantity: 20,
  },
  // Lunch
  {
    name: 'Garden Fresh Salad Bowl',
    category: 'Lunch',
    price: 10.0,
    description:
      'Crisp greens, cherry tomatoes, cucumber, olives and feta with a lemon-herb dressing.',
    imageUrl:
      'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1000&q=80',
    featured: true,
    availableQuantity: 25,
  },
  {
    name: 'Grilled Chicken Sandwich',
    category: 'Lunch',
    price: 11.0,
    description:
      'Marinated grilled chicken, smoked cheese, lettuce and garlic aioli on toasted ciabatta.',
    imageUrl:
      'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=1000&q=80',
    availableQuantity: 30,
  },
  {
    name: 'Creamy Chicken Alfredo',
    category: 'Lunch',
    price: 13.5,
    description:
      'Fettuccine tossed in a rich parmesan cream sauce with grilled chicken and herbs.',
    imageUrl:
      'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=1000&q=80',
    availableQuantity: 20,
  },
  {
    name: 'Beef Burger Classic',
    category: 'Lunch',
    price: 12.0,
    description:
      'Juicy beef patty, cheddar, caramelised onion, pickles and house sauce in a brioche bun.',
    imageUrl:
      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1000&q=80',
    featured: true,
    availableQuantity: 40,
  },
  // Dinner
  {
    name: 'Grilled Ribeye Steak',
    category: 'Dinner',
    price: 24.0,
    description:
      'Hand-cut ribeye grilled to your liking, served with rosemary potatoes and seasonal greens.',
    imageUrl:
      'https://images.unsplash.com/photo-1600891964092-4316c288032e?auto=format&fit=crop&w=1000&q=80',
    featured: true,
    availableQuantity: 15,
  },
  {
    name: 'Lemon Herb Salmon',
    category: 'Dinner',
    price: 21.5,
    description:
      'Atlantic salmon fillet roasted with lemon, garlic and herbs, with quinoa and asparagus.',
    imageUrl:
      'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=1000&q=80',
    availableQuantity: 18,
  },
  {
    name: 'Roast Chicken Platter',
    category: 'Dinner',
    price: 18.0,
    description:
      'Half roast chicken with spiced rice, grilled vegetables and a rich pan gravy.',
    imageUrl:
      'https://images.unsplash.com/photo-1598103442097-8b74394b95c6?auto=format&fit=crop&w=1000&q=80',
    availableQuantity: 20,
  },
  {
    name: 'Garlic Butter Prawns',
    category: 'Dinner',
    price: 19.5,
    description:
      'Succulent prawns sautÃ©ed in garlic butter and chilli, served with crusty bread.',
    imageUrl:
      'https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?auto=format&fit=crop&w=1000&q=80',
    availableQuantity: 15,
  },
  // Traditional Somali
  {
    name: 'Somali Bariis Iskukaris',
    category: 'Traditional Somali Food',
    price: 15.0,
    description:
      'Fragrant spiced rice cooked with tomatoes, cumin and cardamom, served with tender beef.',
    imageUrl:
      'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=1000&q=80',
    featured: true,
    availableQuantity: 30,
  },
  {
    name: 'Suqaar Beef',
    category: 'Traditional Somali Food',
    price: 14.0,
    description:
      'Cubed beef sautÃ©ed with onions, peppers and Somali spices, served with flatbread.',
    imageUrl:
      'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1000&q=80',
    availableQuantity: 25,
  },
  {
    name: 'Canjeero & Honey',
    category: 'Traditional Somali Food',
    price: 6.5,
    description:
      'Traditional fermented flatbread served warm with honey and a touch of ghee.',
    imageUrl:
      'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&w=1000&q=80',
    availableQuantity: 35,
  },
  {
    name: 'Somali Chicken Stew',
    category: 'Traditional Somali Food',
    price: 13.0,
    description:
      'Slow-cooked chicken in a rich tomato and spice stew, served with basmati rice.',
    imageUrl:
      'https://images.unsplash.com/photo-1598103442097-8b74394b95c6?auto=format&fit=crop&w=1000&q=80',
    availableQuantity: 22,
  },
  // Fast Food
  {
    name: 'Margherita Pizza',
    category: 'Fast Food',
    price: 11.5,
    description:
      'Stone-baked pizza with San Marzano tomato, fresh mozzarella and basil.',
    imageUrl:
      'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1000&q=80',
    availableQuantity: 30,
  },
  {
    name: 'Crispy Loaded Fries',
    category: 'Fast Food',
    price: 7.0,
    description:
      'Golden fries topped with cheese sauce, jalapeÃ±os, crispy onions and smoky mayo.',
    imageUrl:
      'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=1000&q=80',
    featured: true,
    availableQuantity: 50,
  },
  {
    name: 'Buttermilk Fried Chicken',
    category: 'Fast Food',
    price: 10.5,
    description:
      'Crispy buttermilk fried chicken with a house spice blend and dipping sauce.',
    imageUrl:
      'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=1000&q=80',
    availableQuantity: 40,
  },
  {
    name: 'Street Beef Tacos',
    category: 'Fast Food',
    price: 9.0,
    description:
      'Three soft tacos filled with spiced beef, salsa, lettuce and lime crema.',
    imageUrl:
      'https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?auto=format&fit=crop&w=1000&q=80',
    availableQuantity: 35,
  },
  // Desserts
  {
    name: 'New York Cheesecake',
    category: 'Desserts',
    price: 6.5,
    description:
      'Velvety baked cheesecake with a buttery biscuit base and berry compote.',
    imageUrl:
      'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=1000&q=80',
    featured: true,
    availableQuantity: 20,
  },
  {
    name: 'Classic Tiramisu',
    category: 'Desserts',
    price: 7.0,
    description:
      'Espresso-soaked ladyfingers layered with mascarpone cream and cocoa.',
    imageUrl:
      'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=1000&q=80',
    availableQuantity: 18,
  },
  {
    name: 'Chocolate Fudge Cake',
    category: 'Desserts',
    price: 6.8,
    description:
      'Rich chocolate sponge layered with dark chocolate fudge and ganache.',
    imageUrl:
      'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1000&q=80',
    availableQuantity: 22,
  },
  {
    name: 'Vanilla Bean Ice Cream',
    category: 'Desserts',
    price: 4.5,
    description:
      'Smooth vanilla bean ice cream served with caramelised nuts.',
    imageUrl:
      'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=1000&q=80',
    availableQuantity: 40,
  },
  // Drinks
  {
    name: 'Tropical Mango Smoothie',
    category: 'Drinks',
    price: 5.0,
    description:
      'Blended mango, pineapple and banana with a hint of lime and coconut.',
    imageUrl:
      'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=1000&q=80',
    featured: true,
    availableQuantity: 50,
  },
  {
    name: 'Fresh Orange Juice',
    category: 'Drinks',
    price: 4.0,
    description:
      'Freshly squeezed oranges, served chilled. No added sugar.',
    imageUrl:
      'https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=1000&q=80',
    availableQuantity: 60,
  },
  {
    name: 'Ethiopian Coffee',
    category: 'Drinks',
    price: 3.5,
    description:
      'Bold, aromatic single-origin coffee brewed fresh to order.',
    imageUrl:
      'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1000&q=80',
    availableQuantity: 100,
  },
  {
    name: 'Somali Spiced Tea',
    category: 'Drinks',
    price: 2.5,
    description:
      'Black tea simmered with cardamom, cinnamon, ginger and cloves.',
    imageUrl:
      'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=1000&q=80',
    availableQuantity: 100,
  },
];

async function main() {
  console.log('Seeding Sahan Restaurant database...');

  // Admin
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@12345';
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@sahanrestaurant.com').toLowerCase();
  const adminName = process.env.ADMIN_NAME || 'Sahan Admin';
  const adminHash = await bcrypt.hash(adminPassword, 10);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { role: 'ADMIN', passwordHash: adminHash, name: adminName },
    create: {
      name: adminName,
      email: adminEmail,
      passwordHash: adminHash,
      role: 'ADMIN',
      phone: '615048051',
    },
  });
  console.log(`Admin ready: ${adminEmail}`);

  // Sample customers
  const customerHash = await bcrypt.hash('Customer@123', 10);
  const customerSeeds = [
    { name: 'Amina Yusuf', email: 'amina@example.com', phone: '615048001' },
    { name: 'Mohamed Ali', email: 'mohamed@example.com', phone: '615048002' },
    { name: 'Sara Hassan', email: 'sara@example.com', phone: '615048003' },
  ];
  const customers = [];
  for (const customer of customerSeeds) {
    const user = await prisma.user.upsert({
      where: { email: customer.email },
      update: {},
      create: { ...customer, passwordHash: customerHash, role: 'CUSTOMER' },
    });
    customers.push(user);
  }
  console.log(`${customers.length} sample customers ready`);

  // Categories
  const categoryMap = new Map();
  for (const category of categories) {
    const slug = slugify(category.name);
    const record = await prisma.category.upsert({
      where: { slug },
      update: {
        name: category.name,
        description: category.description,
        imageUrl: category.imageUrl,
        sortOrder: category.sortOrder,
      },
      create: { ...category, slug },
    });
    categoryMap.set(category.name, record);
  }
  console.log(`${categoryMap.size} categories ready`);

  // Foods
  let foodCount = 0;
  const foodRecords = new Map();
  for (const food of foods) {
    const category = categoryMap.get(food.category);
    if (!category) continue;
    const slug = slugify(food.name);
    const record = await prisma.food.upsert({
      where: { slug },
      update: {
        name: food.name,
        description: food.description,
        price: food.price,
        imageUrl: food.imageUrl,
        featured: Boolean(food.featured),
        availableQuantity: food.availableQuantity ?? 20,
        categoryId: category.id,
      },
      create: {
        name: food.name,
        slug,
        description: food.description,
        price: food.price,
        imageUrl: food.imageUrl,
        featured: Boolean(food.featured),
        available: true,
        availableQuantity: food.availableQuantity ?? 20,
        categoryId: category.id,
      },
    });
    foodRecords.set(food.name, record);
    foodCount += 1;
  }
  console.log(`${foodCount} food items ready`);

  // Sample orders (only when none exist)
  const existingOrders = await prisma.order.count();
  if (existingOrders === 0 && customers.length > 0) {
    const sampleOrders = [
      {
        customer: customers[0],
        status: 'DELIVERED',
        orderType: 'DELIVERY',
        paymentMethod: 'CASH_ON_DELIVERY',
        address: '45 Maple Street, Downtown',
        items: [
          { name: 'Somali Bariis Iskukaris', quantity: 2 },
          { name: 'Somali Spiced Tea', quantity: 2 },
        ],
      },
      {
        customer: customers[1],
        status: 'PREPARING',
        orderType: 'PICKUP',
        paymentMethod: 'PAY_AT_PICKUP',
        items: [
          { name: 'Beef Burger Classic', quantity: 1 },
          { name: 'Crispy Loaded Fries', quantity: 1 },
          { name: 'Fresh Orange Juice', quantity: 2 },
        ],
      },
      {
        customer: customers[2],
        status: 'PENDING',
        orderType: 'DELIVERY',
        paymentMethod: 'CASH_ON_DELIVERY',
        address: '10 Cedar Avenue, Westside',
        items: [
          { name: 'Grilled Ribeye Steak', quantity: 1 },
          { name: 'New York Cheesecake', quantity: 2 },
        ],
      },
      {
        customer: customers[0],
        status: 'CONFIRMED',
        orderType: 'DELIVERY',
        paymentMethod: 'CASH_ON_DELIVERY',
        address: '45 Maple Street, Downtown',
        items: [
          { name: 'Golden Buttermilk Pancakes', quantity: 2 },
          { name: 'Ethiopian Coffee', quantity: 2 },
        ],
      },
    ];

    let seq = 1;
    for (const order of sampleOrders) {
      const itemsData = order.items
        .map((item) => {
          const food = foodRecords.get(item.name);
          if (!food) return null;
          const price = Number(food.price);
          return {
            foodId: food.id,
            name: food.name,
            price,
            quantity: item.quantity,
            lineTotal: Number((price * item.quantity).toFixed(2)),
          };
        })
        .filter(Boolean);

      const subtotal = itemsData.reduce((sum, item) => sum + item.lineTotal, 0);
      const deliveryFee = order.orderType === 'DELIVERY' ? 5 : 0;
      const total = Number((subtotal + deliveryFee).toFixed(2));
      const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');

      await prisma.order.create({
        data: {
          orderNumber: `SHN-${datePart}-0000${seq}`,
          customerId: order.customer.id,
          customerName: order.customer.name,
          customerPhone: order.customer.phone || '615048000',
          customerEmail: order.customer.email,
          deliveryAddress: order.address || null,
          orderType: order.orderType,
          paymentMethod: order.paymentMethod,
          status: order.status,
          subtotal,
          deliveryFee,
          total,
          items: { create: itemsData },
        },
      });
      seq += 1;
    }
    console.log(`${sampleOrders.length} sample orders created`);
  } else {
    console.log('Orders already exist, skipping sample orders');
  }

  // Sample contact messages
  const contactCount = await prisma.contactMessage.count();
  if (contactCount === 0) {
    await prisma.contactMessage.createMany({
      data: [
        {
          name: 'Khadija Omar',
          email: 'khadija@example.com',
          phone: '615048011',
          subject: 'Catering enquiry',
          message:
            'Hello, I would like to enquire about catering for a 50-person event next month. Could you share your packages?',
        },
        {
          name: 'Daniel Reed',
          email: 'daniel@example.com',
          phone: '615048012',
          subject: 'Feedback',
          message:
            'The Somali Bariis was outstanding. Please pass my compliments to the chef!',
        },
      ],
    });
    console.log('Sample contact messages created');
  }

  // Restaurant settings
  await prisma.restaurantSettings.upsert({
    where: { id: 'settings' },
    update: {},
    create: {
      id: 'settings',
      name: 'Sahan Restaurant',
      tagline: 'Taste the Difference.',
      phone: '615048051',
      email: 'hello@sahanrestaurant.com',
      whatsapp: '615048051',
      address: 'Barmuudo, Bakaaro, Mogadishu, Somalia.',
      openingHours: 'Open 24 Hours',
      facebook: 'https://facebook.com',
      instagram: 'https://instagram.com',
      twitter: 'https://twitter.com',
    },
  });
  console.log('Restaurant settings ready');

  console.log('\nSeed complete!');
  console.log(`Admin login: ${adminEmail} / ${adminPassword}`);
  console.log('Customer login: amina@example.com / Customer@123');
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });



