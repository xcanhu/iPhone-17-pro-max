const https = require('https');

// 从环境变量读取配置
const WECHAT_PUSH_KEY = process.env.WECHAT_PUSH_KEY || '2faee45ef5464cfaaf8447b66363c6ef';
const APPLE_COOKIE = process.env.APPLE_COOKIE || '';

const url = 'https://www.apple.com/hk-zh/shop/fulfillment-messages?fae=true&pl=true&mts.0=regular&mts.1=compact&parts.0=MFYQ4ZA/A';

const options = {
  headers: {
    'accept': '*/*',
    'accept-language': 'zh-CN,zh;q=0.9',
    'cookie': APPLE_COOKIE || 'dssf=1; dssid2=ad5350ed-dfc6-4d8f-9f53-3175607d0806; as_sfa=Mnxoay16aHxoay16aHx8emhfSEt8Y29uc3VtZXJ8aW50ZXJuZXR8MHwwfDE; geo=HK; s_cc=true; as_pcts=1nVQXYzgvJKFcoXMCsAmCjoDDJhsf5IbQKmJAeMDjyt7TU0FecinTIr6jzu6_59gq_i60E4is_EpEzju-iFLJLQLH:oK:nj7Ajo1QfkWDLlv-ksvwE+GED64cvbXIu4Ymce:BZblYvtNiinUZ:Sf65-3s+No90gnGluBKawT+9_rlEo8cwV0mBdNYekKOKL6ed; as_dc=ucp3; as_rumid=fdbda905-5240-4d24-843c-1aae8f8374a2; as_loc=c0a1c7b44bf240046e35972fed9964851c03d69978db1c86eab35aaf6481c868891365bb533da3699411f2ee27f9db8f22641ef7b9938cc7a9a3b95e4d81955103814d20367de1a44c187b90a6e6c800f2e1e2972f5707481c2aeb52c893f92a; as_uct=0; shld_bt_ck=_mQPmyXIhjrofackSPupcQ|1760790038|t_sNavwm6HJ7ma_TLE7Kq_Z00KPQtEwzssZsjCcR4vHiZGZuhuYrQWvMuLCzQbesGPAMqOhI0XkHVwrsGonWqEFlTV1OBfDyM4vNAtZxQ8vyKTyCK5rbjBp9OrPXpDOnKPlJXwWJY5tQeZfxgNa_ATdX9Rmgt-aH1yxXlkGc5cOYZTEMCLzvJ32InQyCZ65Bf8CdoBBcXjx9F59KjLFDnl4O9yz1q36fFMHAKKl_2sZOvElsrMg2pbEGJRaaUjJ2Vg7MUTYUgDgjzXh6BajPyQwQRuvTuI3hyERmZu6NhCo0g6ZjRw9N3dDGUVGdqsIYT-OMJHNiTqFnwMDph-TCjA|EVCHzXtkwn0WYydrU4ylXYVthCo; s_fid=439FC1EFA977FAF1-22B2C4DF5F206928; s_vi=[CS]v1|3479BE9BFE08581A-40000DCE96ECA13A[CE]; sh_spksy=.; as_atb=1.0|MjAyNS0xMC0xOCAwNDo0Mjo1Mw|321cb14bcb6c31cde63cbf55b83d601084ffab46; shld_bt_m=P_39c_ABI3oF-uWORGVJpw|1760794987|74HhZ4wCiNRE5j5gLc7N7w|hJ2nBQXJs619dCaqElYSrIrT4JA; s_sq=applestoreww%3D%2526c.%2526a.%2526activitymap.%2526page%253DAOS%25253A%252520home%25252Fshop_iphone%25252Ffamily%25252Fiphone_17_pro%25252Fselect%2526link%253Diphone%252520%25252F%252520iphone%25252017%252520proiphone%25252017%252520pro%252520m%252520%252528inner%252520text%252529%252520%25257C%252520no%252520href%252520%25257C%252520body%2526region%253Dbody%2526pageIDType%253D1%2526.activitymap%2526.a%2526.c',
    'referer': 'https://www.apple.com/hk-zh/shop/buy-iphone/iphone-17-pro/6.9-%E5%90%8B%E9%A1%AF%E7%A4%BA%E5%99%A8-512gb-%E9%8A%80%E8%89%B2',
    'sec-ch-ua': '"Google Chrome";v="141", "Not?A_Brand";v="8", "Chromium";v="141"',
    'sec-ch-ua-mobile': '?0',
    'sec-ch-ua-platform': '"Windows"',
    'sec-fetch-dest': 'empty',
    'sec-fetch-mode': 'cors',
    'sec-fetch-site': 'same-origin',
    'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36'
  }
};

// 微信推送函数
function sendWechatNotification(title, content) {
  if (!WECHAT_PUSH_KEY) {
    console.log('⚠️  未配置微信推送 Token，跳过推送');
    return;
  }

  const pushUrl = `https://www.pushplus.plus/send?token=${WECHAT_PUSH_KEY}&title=${encodeURIComponent(title)}&content=${encodeURIComponent(content)}&template=html`;

  https.get(pushUrl, (res) => {
    let data = '';
    res.on('data', (chunk) => { data += chunk; });
    res.on('end', () => {
      console.log('✅ 微信推送已发送');
    });
  }).on('error', (err) => {
    console.error('❌ 微信推送失败:', err.message);
  });
}

// 检查库存函数
function checkStock() {
  console.log('🔍 正在检查库存...\n');

  https.get(url, options, (res) => {
    let data = '';

    res.on('data', (chunk) => {
      data += chunk;
    });

    res.on('end', () => {
      try {
        const jsonData = JSON.parse(data);

        // 检查店铺取货信息
        const stores = jsonData.body?.content?.pickupMessage?.stores || [];
        const deliveryInfo = jsonData.body?.content?.deliveryMessage?.['MFYQ4ZA/A'];

        console.log('✅ 成功获取库存信息\n');

        let availableStores = [];

        // 遍历所有店铺检查库存
        stores.forEach(store => {
          const partAvailability = store.partsAvailability?.['MFYQ4ZA/A'];
          const pickupDisplay = partAvailability?.pickupDisplay;

          console.log(`📍 ${store.storeName}`);
          console.log(`   地址: ${store.address?.address2 || ''} ${store.address?.address3 || ''}`);
          console.log(`   距离: ${store.storeDistanceWithUnit || '未知'}`);
          console.log(`   库存状态: ${pickupDisplay || 'unknown'}`);
          console.log('');

          // 只有 pickupDisplay === 'available' 才算有货
          if (pickupDisplay === 'available') {
            availableStores.push({
              name: store.storeName,
              address: `${store.address?.address2 || ''} ${store.address?.address3 || ''}`,
              distance: store.storeDistanceWithUnit || '未知',
              quote: partAvailability.messageTypes?.regular?.storePickupQuote || '有货'
            });
          }
        });

        // 打印配送信息
        if (deliveryInfo) {
          const compactDelivery = deliveryInfo.compact;
          const regularDelivery = deliveryInfo.regular;

          console.log('🚚 配送信息:');
          console.log(`   ${compactDelivery?.label || '运送于'}: ${compactDelivery?.quote || '暂无信息'}`);
          console.log(`   可购买: ${compactDelivery?.isBuyable ? '是' : '否'}`);

          if (regularDelivery?.deliveryOptions) {
            console.log('\n   配送选项:');
            regularDelivery.deliveryOptions.forEach(option => {
              console.log(`   - ${option.displayName}: ${option.date} (${option.shippingCost})`);
            });
          }
          console.log('');
        }

        // 只有店铺有货时才发送通知
        if (availableStores.length > 0) {
          console.log(`🎉 发现 ${availableStores.length} 个店铺有货！`);

          let messageContent = '<h2>iPhone 17 Pro Max 512GB 银色 有货通知</h2>';
          messageContent += `<p>发现 ${availableStores.length} 个店铺有货：</p><ul>`;

          availableStores.forEach(store => {
            messageContent += `<li><strong>${store.name}</strong><br/>`;
            messageContent += `地址: ${store.address}<br/>`;
            messageContent += `距离: ${store.distance}<br/>`;
            messageContent += `状态: ${store.quote}</li>`;

            console.log(`  🏪 ${store.name}`);
            console.log(`     ${store.address}`);
            console.log(`     ${store.distance}`);
            console.log('');
          });

          messageContent += '</ul>';
          messageContent += `<p>查询时间: ${new Date().toLocaleString('zh-CN')}</p>`;
          messageContent += '<p><a href="https://www.apple.com/hk-zh/shop/buy-iphone/iphone-17-pro">立即购买</a></p>';

          // 发送微信推送
          sendWechatNotification('🎉 iPhone 有货啦！', messageContent);
        } else {
          console.log('❌ 所有店铺暂无库存');
        }

      } catch (e) {
        console.error('❌ 数据解析错误:', e.message);
        console.log('原始响应数据:\n', data.substring(0, 500));
      }
    });

  }).on('error', (err) => {
    console.error('❌ 请求错误:', err.message);
  });
}

// 执行检查
checkStock();
