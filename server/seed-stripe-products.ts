import { getUncachableStripeClient } from './stripeClient';

async function createProducts() {
  try {
    const stripe = await getUncachableStripeClient();
    
    const products = await stripe.products.search({ query: "name:'Snaptrip 店舗プラン'" });
    if (products.data.length > 0) {
      console.log('Snaptrip 店舗プランは既に存在します');
      console.log('Product ID:', products.data[0].id);
      
      const prices = await stripe.prices.list({ product: products.data[0].id, active: true });
      if (prices.data.length > 0) {
        console.log('Price ID:', prices.data[0].id);
      }
      return;
    }

    const product = await stripe.products.create({
      name: 'Snaptrip 店舗プラン',
      description: 'Snaptripに店舗を登録し、メニューを管理できる月額プランです。AIによる写真解析と映えランキングで、あなたのお店の魅力を最大限にアピールできます。',
      metadata: {
        type: 'subscription',
        features: '店舗登録,メニュー管理,写真アップロード,ランキング掲載',
      },
    });

    console.log('Created product:', product.id);

    const monthlyPrice = await stripe.prices.create({
      product: product.id,
      unit_amount: 1000000,
      currency: 'jpy',
      recurring: { interval: 'month' },
      metadata: {
        plan: 'monthly',
      },
    });

    console.log('Created monthly price:', monthlyPrice.id, '- ¥10,000/月');

  } catch (error) {
    console.error('Error creating products:', error);
  }
}

createProducts();
