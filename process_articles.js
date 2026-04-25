// 处理content目录中的Markdown文件并生成articles数组
const fs = require('fs');
const path = require('path');

const contentDir = 'content';
const outputFile = 'data.js';

// 读取data.js文件的开头部分
const dataJsContent = fs.readFileSync(outputFile, 'utf8');
const startPart = dataJsContent.split('// 文章数据')[0] + '// 文章数据\n    articles: [\n';

// 读取content目录中的所有Markdown文件
const files = fs.readdirSync(contentDir).filter(file => file.endsWith('.md'));

let articles = [];
let id = 1;

files.forEach(file => {
    const filePath = path.join(contentDir, file);
    const content = fs.readFileSync(filePath, 'utf8');
    
    // 提取标题
    const titleMatch = content.match(/^#\s+(.+)$/m);
    const title = titleMatch ? titleMatch[1] : file.replace('.md', '');
    
    // 提取副标题
    const subtitleMatch = content.match(/^##\s+副标题：(.+)$/m);
    const subtitle = subtitleMatch ? subtitleMatch[1] : '';
    
    // 确定分类
    let category = '常见问题自查';
    if (file.includes('头层牛皮') || file.includes('绵羊皮') || file.includes('山羊皮') || 
        file.includes('磨砂皮') || file.includes('油蜡皮') || file.includes('植鞣皮') || 
        file.includes('荔枝纹皮') || file.includes('PU仿皮') || file.includes('仿皮')) {
        category = '皮衣材质类';
    } else if (file.includes('水貂皮') || file.includes('狐狸毛') || file.includes('貉子毛') || 
               file.includes('兔毛') || file.includes('羊羔毛') || file.includes('皮草')) {
        category = '皮草/皮毛一体类';
    } else if (file.includes('错误') || file.includes('禁忌') || file.includes('禁用') || 
               file.includes('暴晒') || file.includes('淋雨') || file.includes('廉价')) {
        category = '避雷指南';
    }
    
    // 提取标签
    const tags = [];
    const tagPatterns = [
        /头层牛皮|绵羊皮|山羊皮|机车皮|磨砂皮|翻毛皮|油蜡皮|植鞣皮|荔枝纹皮|PU仿皮|仿皮/,
        /水貂皮|狐狸毛|貉子毛|兔毛|羊羔毛|皮毛一体|皮草/,
        /清洗|水洗|上油|保养|护理|收纳|防潮|防虫|除尘|去油|修复/,
        /发霉|变硬|开裂|掉色|串色|掉毛|缩水|异味|暴晒|淋雨/
    ];
    
    for (const pattern of tagPatterns) {
        const match = content.match(pattern);
        if (match && !tags.includes(match[0])) {
            tags.push(match[0]);
        }
    }
    
    // 生成随机的浏览量和点赞数
    const views = Math.floor(Math.random() * 1000) + 100;
    const likes = Math.floor(Math.random() * 100) + 10;
    
    // 生成随机的创建日期（最近30天内）
    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * 30));
    const created_at = date.toISOString().split('T')[0];
    
    // 创建文章对象
    const article = {
        id: id++,
        title: title,
        subtitle: subtitle,
        category: category,
        tags: tags.slice(0, 6),
        content: content,
        views: views,
        likes: likes,
        created_at: created_at
    };
    
    articles.push(article);
});

// 生成articles数组的JSON字符串
const articlesJson = articles.map(article => {
    return `        {
            id: ${article.id},
            title: '${article.title}',
            subtitle: '${article.subtitle}',
            category: '${article.category}',
            tags: [${article.tags.map(tag => `'${tag}'`).join(', ')}],
            content: \`${article.content.replace(/\`/g, '\\`')}\`,
            views: ${article.views},
            likes: ${article.likes},
            created_at: '${article.created_at}'
        }`;
}).join(',\n');

// 读取data.js文件的结尾部分
const endPart = dataJsContent.split(']')[1];

// 生成新的data.js文件内容
const newContent = startPart + articlesJson + '\n    ]' + endPart;

// 写入文件
fs.writeFileSync(outputFile, newContent, 'utf8');

console.log(`成功处理了 ${articles.length} 篇文章`);
console.log('data.js 文件已更新');