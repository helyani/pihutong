// 主应用脚本
class App {
    constructor() {
        this.currentPage = 'home';
        this.currentCategory = 'all';
        this.currentArticle = null;
        this.init();
    }

    init() {
        this.renderApp();
        this.setupEventListeners();
        this.startBannerSlider();
    }

    renderApp() {
        const app = document.getElementById('app');
        app.innerHTML = `
            ${this.renderHeader()}
            <main class="main">
                ${this.renderContent()}
            </main>
            ${this.renderBottomNav()}
            ${this.renderBackToTop()}
        `;
    }

    renderHeader() {
        return `
            <header class="header leather-texture">
                <div class="header-content">
                    <div class="logo">皮护通</div>
                    <nav>
                        <ul class="nav-links">
                            <li><a href="#home" onclick="app.navigate('home')">首页</a></li>
                            <li><a href="#knowledge" onclick="app.navigate('knowledge')">知识库</a></li>
                            <li><a href="#community" onclick="app.navigate('community')">社区</a></li>
                            <li><a href="#profile" onclick="app.navigate('profile')">我的</a></li>
                        </ul>
                    </nav>
                </div>
            </header>
        `;
    }

    renderContent() {
        switch (this.currentPage) {
            case 'home':
                return this.renderHomePage();
            case 'knowledge':
                return this.renderKnowledgePage();
            case 'article':
                return this.renderArticlePage();
            case 'community':
                return this.renderCommunityPage();
            case 'profile':
                return this.renderProfilePage();
            case 'services':
                return this.renderServicesPage();
            default:
                return this.renderHomePage();
        }
    }

    renderServicesPage() {
        return `
            <div class="container services-page">
                <h2 class="section-title">上海专业皮具皮草护理机构</h2>
                <div class="service-card">
                    <div class="service-header">
                        <h3>上海皮护通专业护理中心</h3>
                        <div class="service-rating">⭐⭐⭐⭐⭐</div>
                    </div>
                    <div class="service-info">
                        <p><strong>地址：</strong>上海市静安区南京西路1268号恒隆广场46楼</p>
                        <p><strong>电话：</strong>021-61228888</p>
                        <p><strong>营业时间：</strong>周一至周日 10:00-20:00</p>
                        <p><strong>服务项目：</strong></p>
                        <ul>
                            <li>皮衣清洗护理</li>
                            <li>皮草专业保养</li>
                            <li>皮具修复翻新</li>
                            <li>皮革染色改色</li>
                            <li>皮草防虫储存</li>
                        </ul>
                        <p><strong>特色服务：</strong>24小时快速护理，免费上门取送</p>
                    </div>
                    <div class="service-actions">
                        <button class="btn btn-primary" onclick="window.open('tel:021-61228888')">电话咨询</button>
                        <button class="btn btn-secondary" onclick="window.open('https://maps.google.com/maps?q=上海市静安区南京西路1268号恒隆广场46楼', '_blank')">查看地图</button>
                    </div>
                </div>
                <div class="service-tips">
                    <h4>选择专业护理机构的建议：</h4>
                    <ul>
                        <li>查看机构资质和专业设备</li>
                        <li>了解护理师的专业经验</li>
                        <li>询问服务流程和价格明细</li>
                        <li>查看客户评价和案例</li>
                    </ul>
                </div>
            </div>
        `;
    }

    renderHomePage() {
        const filteredArticles = this.currentCategory === 'all' 
            ? AppData.articles.slice(0, 8)
            : AppData.articles.filter(article => article.category === this.currentCategory);

        return `
            <div class="container">
                ${this.renderBanner()}
                ${this.renderFeatures()}
                ${this.renderTodayRecommend()}
                ${this.renderCategoryTags()}
                <div class="category-articles">
                    ${this.currentCategory !== 'all' ? `<p style="margin-bottom: 1rem; color: var(--light-brown);">当前分类：${this.currentCategory}，共 ${filteredArticles.length} 篇文章</p>` : ''}
                    <div class="knowledge-grid">
                        ${filteredArticles.map(article => `
                            <div class="knowledge-card">
                                <h3>${article.title}</h3>
                                <p>${article.subtitle}</p>
                                <div class="article-tags">
                                    ${article.tags.slice(0, 3).map(tag => `<span class="article-tag">${tag}</span>`).join('')}
                                </div>
                                <div class="knowledge-meta">
                                    <span>浏览 ${article.views}</span>
                                    <span>点赞 ${article.likes}</span>
                                </div>
                                <button class="btn btn-secondary" onclick="app.viewArticle(${article.id})">查看详情</button>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;
    }

    renderBanner() {
        return `
            <div class="banner">
                ${AppData.banners.map((banner, index) => {
                    let articleId = 1;
                    if (index === 0) articleId = 1; // 皮护通介绍 → 第1篇文章
                    if (index === 1) articleId = 1; // 头层牛皮护理 → 第1篇文章
                    if (index === 2) articleId = 4; // 皮草保养秘诀 → 第4篇文章（水貂皮）
                    return `
                        <div class="banner-slide ${index === 0 ? 'active' : ''}" style="background-image: url('${banner.image}')" onclick="app.viewArticle(${articleId})">
                            <div class="banner-content" onclick="app.viewArticle(${articleId})"><h2>${banner.title}</h2><p>${banner.subtitle}</p></div>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    }

    renderFeatures() {
        return `
            <div class="features-grid">
                ${AppData.features.map(feature => `
                    <div class="feature-card" onclick="app.navigate('${feature.link.replace('#', '')}')" style="cursor: pointer;">
                        <div class="feature-icon">${feature.icon}</div>
                        <h3>${feature.title}</h3>
                        <p>${feature.subtitle}</p>
                    </div>
                `).join('')}
            </div>
        `;
    }

    renderTodayRecommend() {
        const recommendArticles = AppData.articles.slice(0, 3);
        return `
            <div class="today-recommend">
                <h2 class="section-title">今日推荐</h2>
                <div class="recommend-grid">
                    ${recommendArticles.map(article => `
                        <div class="recommend-card">
                            <div class="recommend-image" style="background-image: url('https://images.unsplash.com/photo-1557409518-9ab0f32b8662?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80')"></div>
                            <div class="recommend-content">
                                <h3>${article.title}</h3>
                                <p>${article.subtitle}</p>
                                <div class="recommend-meta">
                                    <span>浏览 ${article.views}</span>
                                    <span>点赞 ${article.likes}</span>
                                </div>
                                <button class="btn" onclick="app.viewArticle(${article.id})">查看详情</button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    renderCategoryTags() {
        return `
            <div class="category-tags">
                <h2 class="section-title">材质分类</h2>
                <div class="tags-container">
                    <div class="category-tag ${this.currentCategory === 'all' ? 'active' : ''}" onclick="app.filterCategory('all')">
                        全部
                    </div>
                    ${AppData.categories.map(category => `
                        <div class="category-tag ${this.currentCategory === category.name ? 'active' : ''}" onclick="app.filterCategory('${category.name}')">
                            ${category.icon} ${category.name}
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    renderKnowledgePage() {
        const filteredArticles = this.currentCategory === 'all' 
            ? AppData.articles 
            : AppData.articles.filter(article => article.category === this.currentCategory);

        return `
            <div class="container knowledge-base">
                <h2 class="section-title">皮衣皮草洗护知识库</h2>
                <div class="search-container">
                    <input type="text" class="search-box" placeholder="搜索护理知识..." onkeyup="app.searchArticles(this.value)">
                </div>
                ${this.renderCategoryTags()}
                <div class="knowledge-grid" id="knowledge-grid">
                    ${filteredArticles.map(article => `
                        <div class="knowledge-card">
                            <h3>${article.title}</h3>
                            <p>${article.subtitle}</p>
                            <div class="article-tags">
                                ${article.tags.slice(0, 3).map(tag => `<span class="article-tag">${tag}</span>`).join('')}
                            </div>
                            <div class="knowledge-meta">
                                <span>浏览 ${article.views}</span>
                                <span>点赞 ${article.likes}</span>
                            </div>
                            <button class="btn btn-secondary" onclick="app.viewArticle(${article.id})">查看详情</button>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    renderArticlePage() {
        const article = AppData.articles.find(a => a.id === this.currentArticle);
        if (!article) return '<div class="container"><p>文章不存在</p></div>';

        return `
            <div class="article-detail">
                <button class="btn btn-secondary" onclick="app.navigate('knowledge')" style="margin-bottom: 1rem;">返回知识库</button>
                <h1>${article.title}</h1>
                <h2>${article.subtitle}</h2>
                <div class="article-meta">
                    <span>分类：${article.category}</span>
                    <span>浏览：${article.views}</span>
                    <span>点赞：${article.likes}</span>
                    <span>发布日期：${article.created_at}</span>
                </div>
                <div class="article-tags">
                    ${article.tags.map(tag => `<span class="article-tag">${tag}</span>`).join('')}
                </div>
                <div class="article-content">
                    ${this.parseMarkdown(article.content)}
                </div>
            </div>
        `;
    }

    renderCommunityPage() {
        return `
            <div class="container">
                <h2 class="section-title">社区问答</h2>
                <div class="search-container">
                    <input type="text" class="search-box" id="qa-search" placeholder="输入问题关键词，AI助手帮你解答..." onkeyup="app.handleQASearch(this.value)">
                </div>

                <div id="ai-reply-container" style="display: none; background-color: white; border-radius: 12px; padding: 1.5rem; box-shadow: var(--shadow-md); margin-bottom: 1.5rem; border-left: 4px solid var(--accent-orange);">
                    <div style="display: flex; align-items: center; margin-bottom: 1rem;">
                        <span style="font-size: 1.5rem; margin-right: 0.5rem;">🤖</span>
                        <span style="font-weight: bold; color: var(--primary-brown);">AI智能助手</span>
                    </div>
                    <p id="ai-reply-content" style="color: var(--light-black); line-height: 1.6;"></p>
                </div>

                <div style="background-color: white; border-radius: 12px; padding: 1.5rem; box-shadow: var(--shadow-md); margin-bottom: 1.5rem;">
                    <h3 style="color: var(--primary-brown); margin-bottom: 1rem;">
                        <span style="margin-right: 0.5rem;">🔥</span>热门问题
                    </h3>
                    <div id="popular-qa-list">
                        ${AppData.qaData.filter(qa => qa.isPopular).map(qa => `
                            <div class="qa-item" onclick="app.toggleQA(${qa.id})" style="padding: 1rem; border-bottom: 1px solid var(--light-gray); cursor: pointer;">
                                <div style="display: flex; justify-content: space-between; align-items: center;">
                                    <p style="font-weight: 500; color: var(--light-black);">${qa.question}</p>
                                    <span style="color: var(--light-brown); font-size: 1.2rem;">+</span>
                                </div>
                                <div id="qa-answer-${qa.id}" style="display: none; margin-top: 1rem; padding-top: 1rem; border-top: 1px dashed var(--light-gray);">
                                    <p style="color: #666; line-height: 1.6;">${qa.answer}</p>
                                    <div style="margin-top: 0.8rem; display: flex; gap: 1rem; font-size: 0.85rem; color: #999;">
                                        <span>浏览 ${qa.views}</span>
                                        <span>点赞 ${qa.likes}</span>
                                        <span>${qa.category}</span>
                                    </div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <div style="background-color: white; border-radius: 12px; padding: 1.5rem; box-shadow: var(--shadow-md);">
                    <h3 style="color: var(--primary-brown); margin-bottom: 1rem;">
                        <span style="margin-right: 0.5rem;">💬</span>最新问答
                    </h3>
                    <div id="all-qa-list">
                        ${AppData.qaData.slice(0, 10).map(qa => `
                            <div class="qa-item" onclick="app.toggleQA(${qa.id})" style="padding: 1rem; border-bottom: 1px solid var(--light-gray); cursor: pointer;">
                                <div style="display: flex; justify-content: space-between; align-items: center;">
                                    <p style="font-weight: 500; color: var(--light-black);">${qa.question}</p>
                                    <span style="color: var(--light-brown); font-size: 1.2rem;">+</span>
                                </div>
                                <div id="qa-answer-${qa.id}" style="display: none; margin-top: 1rem; padding-top: 1rem; border-top: 1px dashed var(--light-gray);">
                                    <p style="color: #666; line-height: 1.6;">${qa.answer}</p>
                                    <div style="margin-top: 0.8rem; display: flex; gap: 1rem; font-size: 0.85rem; color: #999;">
                                        <span>浏览 ${qa.views}</span>
                                        <span>点赞 ${qa.likes}</span>
                                        <span>${qa.category}</span>
                                    </div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <div style="background-color: var(--cream); border-radius: 12px; padding: 1.5rem; box-shadow: var(--shadow-sm); margin-top: 1.5rem; text-align: center;">
                    <p style="color: var(--light-brown); margin-bottom: 0.5rem;">没有找到答案？</p>
                    <p style="color: #999; font-size: 0.9rem;">试试输入关键词搜索，或联系专业护理师获取帮助</p>
                </div>
            </div>
        `;
    }

    renderProfilePage() {
        return `
            <div class="container">
                <h2 class="section-title">个人中心</h2>
                <div style="background-color: white; border-radius: 12px; padding: 2rem; box-shadow: var(--shadow-md); margin-top: 1.5rem;">
                    <div style="text-align: center; margin-bottom: 2rem;">
                        <div style="width: 100px; height: 100px; border-radius: 50%; background-color: var(--light-brown); color: white; display: flex; align-items: center; justify-content: center; font-size: 2.5rem; margin: 0 auto 1rem;">
                            👤
                        </div>
                        <h3>用户中心</h3>
                    </div>
                    <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem;">
                        <div style="padding: 1.5rem; border: 1px solid var(--light-gray); border-radius: 8px; text-align: center;">
                            <div style="font-size: 1.5rem; margin-bottom: 0.5rem;">📚</div>
                            <p>收藏的文章</p>
                            <p style="font-weight: bold; color: var(--primary-brown);">0</p>
                        </div>
                        <div style="padding: 1.5rem; border: 1px solid var(--light-gray); border-radius: 8px; text-align: center;">
                            <div style="font-size: 1.5rem; margin-bottom: 0.5rem;">💬</div>
                            <p>我的问答</p>
                            <p style="font-weight: bold; color: var(--primary-brown);">0</p>
                        </div>
                        <div style="padding: 1.5rem; border: 1px solid var(--light-gray); border-radius: 8px; text-align: center;">
                            <div style="font-size: 1.5rem; margin-bottom: 0.5rem;">⭐</div>
                            <p>我的点赞</p>
                            <p style="font-weight: bold; color: var(--primary-brown);">0</p>
                        </div>
                        <div style="padding: 1.5rem; border: 1px solid var(--light-gray); border-radius: 8px; text-align: center;">
                            <div style="font-size: 1.5rem; margin-bottom: 0.5rem;">⚙️</div>
                            <p>设置</p>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    renderBottomNav() {
        return `
            <nav class="bottom-nav">
                ${AppData.navItems.map(item => `
                    <div class="nav-item ${this.currentPage === item.link.replace('#', '') ? 'active' : ''}" onclick="app.navigate('${item.link.replace('#', '')}')">
                        <div class="nav-icon">${item.icon}</div>
                        <div class="nav-text">${item.text}</div>
                    </div>
                `).join('')}
            </nav>
        `;
    }

    renderBackToTop() {
        return `
            <div class="back-to-top" id="backToTop" onclick="app.scrollToTop()">
                ↑
            </div>
        `;
    }

    setupEventListeners() {
        // 滚动事件
        window.addEventListener('scroll', () => {
            const backToTop = document.getElementById('backToTop');
            if (window.scrollY > 300) {
                backToTop.classList.add('visible');
            } else {
                backToTop.classList.remove('visible');
            }
        });
    }

    startBannerSlider() {
        let currentSlide = 0;
        const slides = document.querySelectorAll('.banner-slide');
        const totalSlides = slides.length;

        setInterval(() => {
            slides[currentSlide].classList.remove('active');
            currentSlide = (currentSlide + 1) % totalSlides;
            slides[currentSlide].classList.add('active');
        }, 3000);
    }

    navigate(page) {
        this.currentPage = page;
        this.currentArticle = null;
        this.renderApp();
        this.setupEventListeners();
        this.startBannerSlider();
        window.scrollTo(0, 0);
    }

    viewArticle(articleId) {
        this.currentPage = 'article';
        this.currentArticle = articleId;
        this.renderApp();
        window.scrollTo(0, 0);
    }

    filterCategory(category) {
        this.currentCategory = category;
        // 保持在当前页面（如果是首页就留在首页）
        this.renderApp();
        this.setupEventListeners();
        this.startBannerSlider();
        window.scrollTo(0, 0);
    }

    searchArticles(keyword) {
        const grid = document.getElementById('knowledge-grid');
        if (!grid) return;

        const filteredArticles = AppData.articles.filter(article => 
            article.title.toLowerCase().includes(keyword.toLowerCase()) ||
            article.subtitle.toLowerCase().includes(keyword.toLowerCase()) ||
            article.tags.some(tag => tag.toLowerCase().includes(keyword.toLowerCase()))
        );

        grid.innerHTML = filteredArticles.map(article => `
            <div class="knowledge-card">
                <h3>${article.title}</h3>
                <p>${article.subtitle}</p>
                <div class="article-tags">
                    ${article.tags.slice(0, 3).map(tag => `<span class="article-tag">${tag}</span>`).join('')}
                </div>
                <div class="knowledge-meta">
                    <span>浏览 ${article.views}</span>
                    <span>点赞 ${article.likes}</span>
                </div>
                <button class="btn btn-secondary" onclick="app.viewArticle(${article.id})">查看详情</button>
            </div>
        `).join('');
    }

    handleQASearch(keyword) {
        const aiContainer = document.getElementById('ai-reply-container');
        const aiContent = document.getElementById('ai-reply-content');

        if (!aiContainer || !aiContent) return;

        if (keyword.length < 2) {
            aiContainer.style.display = 'none';
            return;
        }

        aiContainer.style.display = 'block';
        aiContent.innerHTML = '<span style="color: var(--light-brown);">正在分析您的问题...</span>';

        setTimeout(() => {
            const reply = this.getAIReply(keyword);
            aiContent.innerHTML = reply;
        }, 500);
    }

    getAIReply(keyword) {
        const keywords = AppData.aiKeywords;
        const lowerKeyword = keyword.toLowerCase();

        for (const [key, value] of Object.entries(keywords)) {
            if (lowerKeyword.includes(key) || key.includes(lowerKeyword)) {
                return `<strong>关于"${key}"：</strong><br><br>${value}<br><br><span style="color: var(--light-brown); font-size: 0.9rem;">💡 提示：如果需要更详细的解答，请在下方热门问题中查找，或浏览知识库相关文章。</span>`;
            }
        }

        const relatedQAs = AppData.qaData.filter(qa =>
            qa.question.toLowerCase().includes(lowerKeyword) ||
            qa.answer.toLowerCase().includes(lowerKeyword) ||
            qa.tags.some(tag => tag.toLowerCase().includes(lowerKeyword))
        );

        if (relatedQAs.length > 0) {
            let response = '<strong>为您找到相关问题：</strong><br><br>';
            relatedQAs.slice(0, 3).forEach(qa => {
                response += `<div style="margin-bottom: 1rem; padding: 1rem; background-color: var(--cream); border-radius: 8px;">
                    <p style="font-weight: 500; margin-bottom: 0.5rem;">${qa.question}</p>
                    <p style="color: #666; font-size: 0.9rem;">${qa.answer.substring(0, 100)}...</p>
                </div>`;
            });
            response += '<span style="color: var(--light-brown); font-size: 0.9rem;">💡 提示：点击上述问题查看完整解答。</span>';
            return response;
        }

        return `<strong>抱歉，暂无精确匹配的回答。</strong><br><br>您可以尝试：<br>1. 换用更通用的关键词（如"清洗"、"保养"等）<br>2. 浏览下方的热门问题列表<br>3. 进入知识库搜索更多相关文章<br><br><span style="color: var(--light-brown);">如有紧急问题，建议咨询专业皮革护理店。</span>`;
    }

    toggleQA(qaId) {
        const answerElement = document.getElementById(`qa-answer-${qaId}`);
        if (!answerElement) return;

        const allAnswers = document.querySelectorAll('[id^="qa-answer-"]');
        allAnswers.forEach(el => {
            if (el.id !== `qa-answer-${qaId}`) {
                el.style.display = 'none';
            }
        });

        if (answerElement.style.display === 'none') {
            answerElement.style.display = 'block';
        } else {
            answerElement.style.display = 'none';
        }
    }

    scrollToTop() {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    parseMarkdown(content) {
        return content
            .replace(/^# (.*$)/gm, '<h1>$1</h1>')
            .replace(/^## (.*$)/gm, '<h2>$1</h2>')
            .replace(/^### (.*$)/gm, '<h3>$1</h3>')
            .replace(/^#### (.*$)/gm, '<h4>$1</h4>')
            .replace(/^\*\*\*(.*?)\*\*\*/gm, '<strong>$1</strong>')
            .replace(/^\*(.*$)/gm, '<li>$1</li>')
            .replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>')
            .replace(/^\d+\. (.*$)/gm, '<li>$1</li>')
            .replace(/(<li>.*<\/li>)/s, '<ol>$1</ol>')
            .replace(/\n/g, '<br>');
    }
}

// 初始化应用
let app;
window.addEventListener('DOMContentLoaded', () => {
    app = new App();
    window.app = app;
});