const MongoClient = require('mongodb').MongoClient;
const fs = require('fs');
const path = require('path');

const url = 'mongodb://localhost:27017';
const dbName = 'leather_care';

const contentDir = path.join(__dirname, 'content');

function extractFrontMatter(content) {
  const titleMatch = content.match(/^#\s+(.+)$/m);
  const subtitleMatch = content.match(/^##\s+副标题：(.+)$/m);

  return {
    title: titleMatch ? titleMatch[1] : '',
    subtitle: subtitleMatch ? subtitleMatch[1] : ''
  };
}

function extractTags(content) {
  const tags = [];
  const tagMatches = content.match(/【(.+?)】/g);
  if (tagMatches) {
    tagMatches.forEach(tag => {
      tags.push(tag.replace(/【|】/g, ''));
    });
  }
  return tags;
}

function determineCategory(title, tags) {
  const categoryMap = {
    '头层牛皮': '皮衣材质类',
    '绵羊皮': '皮衣材质类',
    '山羊皮': '皮衣材质类',
    '磨砂皮': '皮衣材质类',
    '翻毛皮': '皮衣材质类',
    '油蜡皮': '皮衣材质类',
    '植鞣皮': '皮衣材质类',
    '荔枝纹皮': '皮衣材质类',
    'PU仿皮': '皮衣材质类',
    '水貂皮': '皮草/皮毛一体类',
    '狐狸毛': '皮草/皮毛一体类',
    '貉子毛': '皮草/皮毛一体类',
    '兔毛': '皮草/皮毛一体类',
    '羊羔毛': '皮草/皮毛一体类',
    '皮毛一体': '皮草/皮毛一体类',
    '皮草真假': '皮草/皮毛一体类'
  };

  for (const [key, category] of Object.entries(categoryMap)) {
    if (title.includes(key) || tags.some(t => t.includes(key))) {
      return category;
    }
  }

  if (title.includes('发霉') || title.includes('变硬') || title.includes('开裂') ||
      title.includes('掉色') || title.includes('串色') || title.includes('掉毛') ||
      title.includes('缩水') || title.includes('异味') || title.includes('拉链') ||
      title.includes('五金') || title.includes('收纳') || title.includes('家用') ||
      title.includes('专业')) {
    return '常见问题自查';
  }

  if (title.includes('错误') || title.includes('禁忌') || title.includes('禁用') ||
      title.includes('暴晒') || title.includes('淋雨') || title.includes('廉价')) {
    return '避雷指南';
  }

  return '常见问题自查';
}

function getTagsFromContent(content) {
  const tags = [];
  const patterns = [
    /头层牛皮|绵羊皮|山羊皮|机车皮|磨砂皮|翻毛皮|油蜡皮|植鞣皮|荔枝纹皮|PU仿皮|仿皮/,
    /水貂皮|狐狸毛|貉子毛|兔毛|羊羔毛|皮毛一体|皮草/,
    /清洗|水洗|上油|保养|护理|收纳|防潮|防虫|除尘|去油|修复/,
    /发霉|变硬|开裂|掉色|串色|掉毛|缩水|异味|暴晒|淋雨/
  ];

  const tagMap = {
    '头层牛皮': '头层牛皮', '绵羊皮': '绵羊皮', '山羊皮': '山羊皮', '机车皮': '机车皮',
    '磨砂皮': '磨砂皮', '翻毛皮': '翻毛皮', '油蜡皮': '油蜡皮', '植鞣皮': '植鞣皮',
    '荔枝纹皮': '荔枝纹皮', 'PU仿皮': 'PU仿皮', '仿皮': '仿皮',
    '水貂皮': '水貂皮', '狐狸毛': '狐狸毛', '貉子毛': '貉子毛', '兔毛': '兔毛',
    '羊羔毛': '羊羔毛', '皮毛一体': '皮毛一体', '皮草': '皮草',
    '清洗': '清洗', '水洗': '水洗', '上油': '上油', '保养': '保养',
    '护理': '护理', '收纳': '收纳', '防潮': '防潮', '防虫': '防虫',
    '除尘': '除尘', '去油': '去油', '修复': '修复',
    '发霉': '发霉', '变硬': '变硬', '开裂': '开裂', '掉色': '掉色',
    '串色': '串色', '掉毛': '掉毛', '缩水': '缩水', '异味': '异味',
    '暴晒': '暴晒', '淋雨': '淋雨'
  };

  for (const pattern of patterns) {
    const match = content.match(pattern);
    if (match) {
      const tag = tagMap[match[0]];
      if (tag && !tags.includes(tag)) {
        tags.push(tag);
      }
    }
  }

  return tags.slice(0, 6);
}

async function initDatabase() {
  let client;

  try {
    console.log('正在连接MongoDB...');
    client = await MongoClient.connect(url, { useNewUrlParser: true, useUnifiedTopology: true });
    console.log('MongoDB连接成功');

    const db = client.db(dbName);

    const articlesCollection = db.collection('articles');
    await articlesCollection.deleteMany({});
    console.log('已清空articles集合');

    const qaCollection = db.collection('qa');
    await qaCollection.deleteMany({});
    console.log('已清空qa集合');

    const categoriesCollection = db.collection('categories');
    await categoriesCollection.deleteMany({});
    console.log('已清空categories集合');

    console.log('正在读取content目录...');
    const files = fs.readdirSync(contentDir).filter(file => file.endsWith('.md'));
    console.log(`找到 ${files.length} 个markdown文件`);

    const articles = [];
    for (const file of files) {
      const filePath = path.join(contentDir, file);
      const content = fs.readFileSync(filePath, 'utf-8');
      const { title, subtitle } = extractFrontMatter(content);
      const tags = getTagsFromContent(content);
      const category = determineCategory(title, tags);

      articles.push({
        title,
        subtitle,
        category,
        tags,
        content,
        created_at: new Date(),
        views: Math.floor(Math.random() * 1000) + 100,
        likes: Math.floor(Math.random() * 100) + 10
      });

      console.log(`已读取: ${title}`);
    }

    console.log('\n正在插入文章到数据库...');
    const insertResult = await articlesCollection.insertMany(articles);
    console.log(`成功插入 ${insertResult.insertedCount} 篇文章`);

    console.log('\n正在创建问答数据...');
    const qaData = [
      {
        question: '皮衣可以水洗吗？',
        answer: '不建议水洗。皮衣的材质特性决定了他不适合水洗，尤其是真皮皮衣。水洗会导致皮衣变硬、开裂、变形甚至报废。如果只是轻微脏污，可以用拧干的湿布轻轻擦拭。',
        category: '常见问题自查',
        tags: ['皮衣', '水洗', '清洗'],
        created_at: new Date()
      },
      {
        question: '皮草掉毛是质量问题吗？',
        answer: '皮草初期掉毛是正常现象，称为"浮毛"。正规厂家生产的皮草在加工过程中会进行浮毛处理，但如果掉毛严重可能是质量问题。建议新购买的皮草先放置几天让浮毛自然脱落。',
        category: '皮草/皮毛一体类',
        tags: ['皮草', '掉毛', '质量问题'],
        created_at: new Date()
      },
      {
        question: '皮衣发霉了怎么处理？',
        answer: '如果皮衣发霉，可以用干净的软布蘸取少量皮革专用防霉剂轻轻擦拭，然后放在通风处晾干。日常存放时要保持干燥通风，避免在潮湿环境中存放皮衣。',
        category: '常见问题自查',
        tags: ['皮衣', '发霉', '处理方法'],
        created_at: new Date()
      },
      {
        question: '绵羊皮和山羊皮哪个更耐用？',
        answer: '山羊皮比绵羊皮更耐磨、更结实。山羊皮的纤维结构紧密，耐磨性好，适合制作需要耐用性的皮衣；而绵羊皮则更柔软细腻，但耐磨性相对较差。根据使用需求选择合适的材质。',
        category: '皮衣材质类',
        tags: ['绵羊皮', '山羊皮', '耐用性'],
        created_at: new Date()
      },
      {
        question: '皮衣收纳要注意什么？',
        answer: '皮衣收纳前要确保清洁干燥，使用宽肩衣架悬挂存放，避免折叠产生褶皱。最好用防尘袋包裹，放在通风干燥处，同时放置干燥剂和防虫剂。定期检查存放状态。',
        category: '常见问题自查',
        tags: ['皮衣', '收纳', '存放'],
        created_at: new Date()
      },
      {
        question: '皮草可以暴晒吗？',
        answer: '绝对不可以。皮草暴晒会导致绒毛失去光泽、变得干燥脆弱，严重的会脱落。皮草应放在阴凉通风处自然晾干，避免阳光直射。',
        category: '避雷指南',
        tags: ['皮草', '暴晒', '禁忌'],
        created_at: new Date()
      },
      {
        question: '磨砂皮脏了怎么清洁？',
        answer: '磨砂皮不能水洗，应该使用专门的磨砂皮清洁剂。先用软毛刷去除表面灰尘，然后将清洁剂喷在污渍处，用软布轻轻擦拭，最后放在通风处自然晾干。',
        category: '皮衣材质类',
        tags: ['磨砂皮', '清洁', '翻毛皮'],
        created_at: new Date()
      },
      {
        question: '皮衣淋雨了怎么办？',
        answer: '皮衣淋雨后不要用力擦拭，用干净的软布轻轻蘸干表面水分，然后放在通风处自然晾干。切忌使用吹风机或暖气烘干，会导致皮革变硬开裂。完全干燥后可适当上油保养。',
        category: '避雷指南',
        tags: ['皮衣', '淋雨', '处理方法'],
        created_at: new Date()
      },
      {
        question: '如何鉴别皮草真假？',
        answer: '鉴别皮草真假可以通过以下方法：1.看外观：真毛皮光泽自然，假毛皮光泽过亮或不均匀；2.摸手感：真皮毛柔软有弹性，假毛皮手感粗糙；3.闻气味：真皮有皮革气味，假皮有塑料味；4.拔毛测试：真毛拔下后根部有毛囊，假毛拔下后根部光滑。',
        category: '皮草/皮毛一体类',
        tags: ['皮草', '真假鉴别', '鉴定方法'],
        created_at: new Date()
      },
      {
        question: '皮衣划破了怎么修复？',
        answer: '轻微划痕可以用皮革护理油轻轻擦拭，反复几次划痕会淡化。中度划痕可用细砂纸轻轻打磨后上油。深度划痕建议送到专业皮革护理店进行修复，不要自行处理以免造成更大损伤。',
        category: '常见问题自查',
        tags: ['皮衣', '划破', '修复'],
        created_at: new Date()
      }
    ];

    const qaInsertResult = await qaCollection.insertMany(qaData);
    console.log(`成功插入 ${qaInsertResult.insertedCount} 条问答数据`);

    console.log('\n正在创建分类索引...');
    const categories = [
      { name: '皮衣材质类', description: '各类皮衣材质的护理指南', order: 1 },
      { name: '皮草/皮毛一体类', description: '皮草类衣物的专业护理', order: 2 },
      { name: '常见问题自查', description: '日常护理中的常见问题解答', order: 3 },
      { name: '避雷指南', description: '护理误区和禁忌事项', order: 4 }
    ];
    const categoriesInsertResult = await categoriesCollection.insertMany(categories);
    console.log(`成功创建 ${categoriesInsertResult.insertedCount} 个分类`);

    await articlesCollection.createIndex({ title: 'text', subtitle: 'text', content: 'text' });
    await articlesCollection.createIndex({ category: 1 });
    await articlesCollection.createIndex({ tags: 1 });
    console.log('已创建文本索引和分类索引');

    const finalCount = await articlesCollection.countDocuments();
    const finalQaCount = await qaCollection.countDocuments();
    console.log('\n========== 初始化完成 ==========');
    console.log(`文章总数: ${finalCount}`);
    console.log(`问答总数: ${finalQaCount}`);
    console.log(`分类总数: ${categories.length}`);
    console.log('================================');

  } catch (error) {
    console.error('初始化失败:', error);
    throw error;
  } finally {
    if (client) {
      await client.close();
      console.log('\nMongoDB连接已关闭');
    }
  }
}

initDatabase();
