/**
 * 帮好手 - 智能购物助手
 * JavaScript 主应用文件
 * Author: MiniMax Agent
 * Date: 2025-12-23
 */

// 创建Vue应用
const { createApp, ref, reactive, computed, watch, onMounted, nextTick } = Vue;

const app = createApp({
    setup() {
        // ==================== 状态管理 ====================
        
        // 认证状态
        const isLoggedIn = ref(false);
        const requireLogin = ref(true);
        const showAuthOverlay = ref(false);
        const authMode = ref('login');
        const authLoading = ref(false);
        const smsCountdown = ref(0);
        
        const loginForm = reactive({
            phone: '',
            password: ''
        });
        
        const registerForm = reactive({
            phone: '',
            smsCode: '',
            password: '',
            confirmPassword: ''
        });
        
        const userInfo = reactive({
            id: '',
            name: '',
            phone: '',
            avatar: ''
        });
        
        const userStats = reactive({
            savedAmount: 0,
            coupons: 0,
            alerts: 0,
            favorites: 0
        });
        
        // 标签页状态
        const activeTab = ref('home');
        
        // 搜索相关
        const showSearchPageFlag = ref(false);
        const globalSearchKeyword = ref('');
        const searchHistory = ref([]);
        const hotSearches = ref(['iPhone 15', '空气净化器', '婴儿推车', '电动牙刷', '蓝牙耳机', '美的冰箱']);
        const globalSearchResults = ref([]);
        
        // 首页数据
        const scenarios = ref([
            { id: 'office', name: '办公', icon: 'desktop', color: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' },
            { id: 'baby', name: '母婴', icon: 'baby', color: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' },
            { id: 'beauty', name: '美妆', icon: 'gem', color: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' },
            { id: 'home', name: '家居', icon: 'home', color: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)' },
            { id: 'electronics', name: '数码', icon: 'phone', color: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)' },
            { id: 'sports', name: '运动', icon: 'aim', color: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)' },
            { id: 'food', name: '食品', icon: 'goods', color: 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)' },
            { id: 'pet', name: '宠物', icon: 'like', color: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)' }
        ]);
        
        const dailyPicks = ref([
            {
                id: 1,
                name: '网易严选 人体工学椅 家用办公椅 透气网布 可调节腰托',
                image: 'https://via.placeholder.com/100x100/f5f5f5/999?text=工学椅',
                currentPrice: 899,
                originalPrice: 1299,
                discount: 6.9,
                tags: ['人体工学', '透气网布', '可调节'],
                platforms: ['天猫', '京东']
            },
            {
                id: 2,
                name: '戴森 V10 Fluffy Extra 无线吸尘器 强劲吸力 除螨率99%',
                image: 'https://via.placeholder.com/100x100/f5f5f5/999?text=戴森',
                currentPrice: 2990,
                originalPrice: 3990,
                discount: 7.5,
                tags: ['无线', '强劲吸力', '除螨'],
                platforms: ['京东', '天猫']
            },
            {
                id: 3,
                name: 'WHOO后 天气丹花献水乳6件套 改善肌肤暗沉',
                image: 'https://via.placeholder.com/100x100/f5f5f5/999?text=后',
                currentPrice: 890,
                originalPrice: 1290,
                discount: 6.9,
                tags: ['补水保湿', '改善暗沉', '套装'],
                platforms: ['天猫', '京东']
            }
        ]);
        
        const hotCoupons = ref([
            { id: 1, value: 100, condition: '满500可用', platform: '天猫' },
            { id: 2, value: 50, condition: '满200可用', platform: '京东' },
            { id: 3, value: 30, condition: '满99可用', platform: '拼多多' },
            { id: 4, value: 20, condition: '满59可用', platform: '淘宝' }
        ]);
        
        // 对比页数据
        const compareScenario = ref('office');
        const compareScenarios = ref([
            { id: 'office', name: '办公' },
            { id: 'baby', name: '母婴' },
            { id: 'beauty', name: '美妆' },
            { id: 'electronics', name: '数码' }
        ]);
        
        const compareList = ref([
            { id: '', name: '', image: '', price: 0, lowestPrice: 0, couponSaving: 0 },
            { id: '', name: '', image: '', price: 0, lowestPrice: 0, couponSaving: 0 }
        ]);
        
        const compareParams = ref([
            { key: 'brand', name: '品牌' },
            { key: 'material', name: '材质' },
            { key: 'rating', name: '评分' },
            { key: 'reviews', name: '评价数' },
            { key: 'warranty', name: '保修期' }
        ]);
        
        const showComparisonResult = ref(false);
        const showProductPickerFlag = ref(false);
        const productPickerSearch = ref('');
        const productPickerResults = ref([]);
        const currentPickerIndex = ref(0);
        
        // 价格曲线页数据
        const priceSearchKeyword = ref('');
        const selectedPlatforms = ref(['天猫', '京东', '拼多多']);
        const allPlatforms = ref(['天猫', '京东', '拼多多', '淘宝']);
        const timeRange = ref(30);
        const currentProductPrice = ref(null);
        const priceSearchResults = ref([]);
        const targetPrice = ref('');
        const priceTrend = ref({ text: '平稳', class: '' });
        const priceVolatility = ref('低');
        const discountLevel = ref('优惠');
        const priceManipulationDetected = ref(false);
        let priceChart = null;
        
        // 优惠券页数据
        const couponSearchKeyword = ref('');
        const couponCategory = ref('all');
        const coupons = ref([
            {
                id: 1,
                name: '天猫超市满减券',
                value: 100,
                condition: '满500可用',
                detail: '可用于天猫超市自营商品',
                expireDate: '2025-12-31到期',
                platform: '天猫',
                stacked: true,
                claimed: false
            },
            {
                id: 2,
                name: '京东自营通用券',
                value: 50,
                condition: '满200可用',
                detail: '京东自营商品通用',
                expireDate: '2025-12-25到期',
                platform: '京东',
                stacked: true,
                claimed: false
            },
            {
                id: 3,
                name: '拼多多百亿补贴券',
                value: 30,
                condition: '满99可用',
                detail: '百亿补贴专场专用',
                expireDate: '2025-12-28到期',
                platform: '拼多多',
                stacked: false,
                claimed: false
            },
            {
                id: 4,
                name: '美的旗舰店店铺券',
                value: 200,
                condition: '满1000可用',
                detail: '美的官方旗舰店专用',
                expireDate: '2025-12-30到期',
                platform: '天猫',
                stacked: true,
                claimed: false
            },
            {
                id: 5,
                name: '数码品类券',
                value: 50,
                condition: '满300可用',
                detail: '数码电子品类专用',
                expireDate: '2025-12-29到期',
                platform: '京东',
                stacked: true,
                claimed: false
            },
            {
                id: 6,
                name: '母婴品类券',
                value: 100,
                condition: '满500可用',
                detail: '母婴用品品类专用',
                expireDate: '2025-12-27到期',
                platform: '天猫',
                stacked: true,
                claimed: false
            }
        ]);
        
        const availableCoupons = ref([
            { id: 1, value: 10, type: 'platform' },
            { id: 2, value: 20, type: 'shop' },
            { id: 3, value: 15, type: 'category' }
        ]);
        
        const selectedCoupons = ref([]);
        const calcOriginalPrice = ref('');
        
        // 评价分析页数据
        const reviewSearchKeyword = ref('');
        const currentReviewProduct = ref({
            id: 1,
            name: '网易严选 人体工学椅',
            image: 'https://via.placeholder.com/80x80/f5f5f5/999?text=工学椅',
            rating: 4.5,
            positiveRate: 85,
            positiveKeywords: {
                '舒适': 1256,
                '支撑好': 892,
                '安装方便': 654,
                '质量好': 523,
                '性价比高': 412
            },
            negativeKeywords: {
                '气味大': 89,
                '轮子差': 56,
                '靠背晃': 34
            },
            highlightedReviews: [
                {
                    user: '用户8837',
                    avatar: 'https://via.placeholder.com/28x28/0052CC/fff?text=8',
                    rating: 5,
                    content: '椅子非常舒适，腰托支撑很好，安装也比较简单，半小时搞定。',
                    date: '2025-12-15',
                    spec: '灰色款'
                },
                {
                    user: '用户9521',
                    avatar: 'https://via.placeholder.com/28x28/07C160/fff?text=9',
                    rating: 4,
                    content: '总体不错，就是刚收到时有一点点味道，散了两天就好了。',
                    date: '2025-12-10',
                    spec: '黑色款'
                }
            ],
            advice: {
                pros: ['腰托支撑优秀，久坐不累', '透气网布设计，夏季不闷热', '安装简单，说明书清晰'],
                cons: ['新家具略有气味，建议通风', '轮子在地毯上移动略费力']
            }
        });
        
        // 提示消息
        const toast = reactive({
            show: false,
            message: '',
            type: 'success',
            duration: 2000
        });
        
        // ==================== 计算属性 ====================
        
        const filteredCoupons = computed(() => {
            let result = coupons.value;
            
            if (couponCategory.value !== 'all') {
                const categoryMap = {
                    'platform': '平台券',
                    'shop': '店铺券',
                    'category': '品类券'
                };
                const targetCategory = categoryMap[couponCategory.value];
                result = result.filter(c => c.platform === targetCategory || c.stacked);
            }
            
            if (couponSearchKeyword.value) {
                const keyword = couponSearchKeyword.value.toLowerCase();
                result = result.filter(c => 
                    c.name.toLowerCase().includes(keyword) ||
                    c.platform.includes(keyword) ||
                    c.condition.includes(keyword)
                );
            }
            
            return result;
        });
        
        // ==================== 方法定义 ====================
        
        // 提示消息
        const showToast = (message, type = 'success', duration = 2000) => {
            toast.message = message;
            toast.type = type;
            toast.duration = duration;
            toast.show = true;
        };
        
        // 获取验证码
        const sendSmsCode = async () => {
            if (!/^1[3-9]\d{9}$/.test(registerForm.phone)) {
                showToast('请输入正确的手机号', 'fail');
                return;
            }
            
            // 模拟发送验证码
            showToast('验证码已发送', 'success');
            smsCountdown.value = 60;
            
            const timer = setInterval(() => {
                smsCountdown.value--;
                if (smsCountdown.value <= 0) {
                    clearInterval(timer);
                }
            }, 1000);
        };
        
        // 处理登录
        const handleLogin = async (values) => {
            authLoading.value = true;
            
            try {
                // 模拟登录请求
                await new Promise(resolve => setTimeout(resolve, 1000));
                
                // 验证账号密码
                if (values.phone === '13800138000' && values.password === '123456') {
                    isLoggedIn.value = true;
                    userInfo.id = '1';
                    userInfo.name = '帮好手用户';
                    userInfo.phone = values.phone;
                    userInfo.avatar = 'https://via.placeholder.com/56x56/0052CC/fff?text=帮';
                    
                    userStats.savedAmount = 1256;
                    userStats.coupons = 8;
                    userStats.alerts = 3;
                    userStats.favorites = 12;
                    
                    showAuthOverlay.value = false;
                    showToast('登录成功', 'success');
                    
                    // 保存登录状态
                    localStorage.setItem('banghaoshou_user', JSON.stringify({
                        isLoggedIn: true,
                        userInfo: userInfo,
                        stats: userStats
                    }));
                } else {
                    showToast('账号或密码错误', 'fail');
                }
            } catch (error) {
                showToast('登录失败，请重试', 'fail');
            } finally {
                authLoading.value = false;
            }
        };
        
        // 处理注册
        const handleRegister = async (values) => {
            if (values.password !== values.confirmPassword) {
                showToast('两次密码不一致', 'fail');
                return;
            }
            
            authLoading.value = true;
            
            try {
                await new Promise(resolve => setTimeout(resolve, 1000));
                
                isLoggedIn.value = true;
                userInfo.id = Date.now().toString();
                userInfo.name = '新用户';
                userInfo.phone = values.phone;
                userInfo.avatar = 'https://via.placeholder.com/56x56/0052CC/fff?text=新';
                
                showAuthOverlay.value = false;
                showToast('注册成功，已自动登录', 'success');
                
                localStorage.setItem('banghaoshou_user', JSON.stringify({
                    isLoggedIn: true,
                    userInfo: userInfo
                }));
            } catch (error) {
                showToast('注册失败，请重试', 'fail');
            } finally {
                authLoading.value = false;
            }
        };
        
        // 退出登录
        const handleLogout = () => {
            isLoggedIn.value = false;
            userInfo.name = '';
            userInfo.phone = '';
            localStorage.removeItem('banghaoshou_user');
            showToast('已退出登录', 'success');
        };
        
        // 搜索页面
        const showSearchPage = () => {
            showSearchPageFlag.value = true;
        };
        
        const clearSearchHistory = () => {
            searchHistory.value = [];
            localStorage.removeItem('banghaoshou_search_history');
        };
        
        const performGlobalSearch = () => {
            if (!globalSearchKeyword.value.trim()) return;
            
            // 添加到搜索历史
            const history = searchHistory.value;
            const index = history.indexOf(globalSearchKeyword.value);
            if (index > -1) {
                history.splice(index, 1);
            }
            history.unshift(globalSearchKeyword.value);
            if (history.length > 10) {
                history.pop();
            }
            searchHistory.value = history;
            localStorage.setItem('banghaoshou_search_history', JSON.stringify(history));
            
            // 模拟搜索结果
            const keyword = globalSearchKeyword.value.toLowerCase();
            globalSearchResults.value = [];
            
            if (keyword.includes('椅') || keyword.includes('椅子')) {
                globalSearchResults.value.push({
                    type: 'product',
                    id: 101,
                    name: '网易严选 人体工学椅 家用办公椅',
                    image: 'https://via.placeholder.com/50x50/f5f5f5/999?text=工学椅',
                    price: 899
                });
            }
            
            if (keyword.includes('优惠') || keyword.includes('券')) {
                globalSearchResults.value.push({
                    type: 'coupon',
                    id: 201,
                    name: '满100减10 平台通用券',
                    value: 10,
                    condition: '满100可用'
                });
            }
            
            if (globalSearchResults.value.length === 0) {
                showToast('未找到相关结果', 'fail');
            }
        };
        
        // 跳转到商品详情
        const goToProduct = (product) => {
            showToast(`查看 ${product.name}`, 'success');
            activeTab.value = 'price';
            priceSearchKeyword.value = product.name;
            searchPrice();
        };
        
        // 跳转优惠券页
        const goToCoupons = () => {
            activeTab.value = 'coupons';
        };
        
        // 领取优惠券
        const claimCoupon = (coupon) => {
            if (!isLoggedIn.value) {
                showAuthOverlay.value = true;
                return;
            }
            
            coupon.claimed = true;
            userStats.coupons++;
            showToast(`已领取 ¥${coupon.value} 优惠券`, 'success');
        };
        
        // 场景化选购
        const goToScenario = (scenario) => {
            showToast(`进入${scenario.name}场景`, 'success');
            compareScenario.value = scenario.id;
            activeTab.value = 'compare';
        };
        
        // 平台标签类型
        const getPlatformType = (platform) => {
            const types = {
                '天猫': 'primary',
                '京东': 'danger',
                '拼多多': 'warning',
                '淘宝': 'primary'
            };
            return types[platform] || 'default';
        };
        
        // 对比页方法
        const showProductPicker = (index) => {
            currentPickerIndex.value = index;
            showProductPickerFlag.value = true;
            productPickerSearch.value = '';
            productPickerResults.value = [
                { id: 1, name: '网易严选 人体工学椅', image: 'https://via.placeholder.com/60x60/f5f5f5/999?text=工学椅', price: 899 },
                { id: 2, name: '保友优b 电脑椅', image: 'https://via.placeholder.com/60x60/f5f5f5/999?text=保友', price: 1299 },
                { id: 3, name: '西昊 M18 人体工学椅', image: 'https://via.placeholder.com/60x60/f5f5f5/999?text=西昊', price: 699 },
                { id: 4, name: '黑白调 电脑椅', image: 'https://via.placeholder.com/60x60/f5f5f5/999?text=黑白调', price: 499 }
            ];
        };
        
        const searchForPicker = () => {
            // 模拟搜索
            const keyword = productPickerSearch.value.toLowerCase();
            if (!keyword) return;
            
            productPickerResults.value = productPickerResults.value.filter(p => 
                p.name.toLowerCase().includes(keyword)
            );
        };
        
        const selectProductForCompare = (product) => {
            compareList.value[currentPickerIndex.value] = {
                id: product.id,
                name: product.name,
                image: product.image,
                price: product.price,
                lowestPrice: Math.floor(product.price * 0.9),
                couponSaving: Math.floor(product.price * 0.1),
                brand: '品牌' + product.id,
                material: '网布',
                rating: (4 + Math.random()).toFixed(1),
                reviews: Math.floor(Math.random() * 10000),
                warranty: '3年'
            };
            showProductPickerFlag.value = false;
            showComparisonResult.value = false;
        };
        
        const removeCompareItem = (index) => {
            compareList.value[index] = { id: '', name: '', image: '', price: 0, lowestPrice: 0, couponSaving: 0 };
            showComparisonResult.value = false;
        };
        
        const loadComparisonData = () => {
            showComparisonResult.value = false;
        };
        
        const generateComparison = () => {
            if (compareList.value.filter(i => i.name).length < 2) {
                showToast('请至少添加两个商品', 'fail');
                return;
            }
            showComparisonResult.value = true;
        };
        
        const getComparisonClass = (key, value, items) => {
            if (!value || !items.every(i => i[key])) return '';
            
            const values = items.map(i => i[key]).filter(v => !isNaN(parseFloat(v)));
            if (values.length < 2) return '';
            
            const numValue = parseFloat(value);
            const maxVal = Math.max(...values);
            const minVal = Math.min(...values);
            
            if (numValue === maxVal) return 'better';
            if (numValue === minVal) return 'worse';
            return '';
        };
        
        // 价格曲线方法
        const togglePlatform = (platform) => {
            const index = selectedPlatforms.value.indexOf(platform);
            if (index > -1) {
                selectedPlatforms.value.splice(index, 1);
            } else {
                selectedPlatforms.value.push(platform);
            }
        };
        
        const searchPrice = () => {
            if (!priceSearchKeyword.value.trim()) {
                showToast('请输入商品名称', 'fail');
                return;
            }
            
            // 模拟搜索结果
            priceSearchResults.value = [
                {
                    id: 1,
                    name: priceSearchKeyword.value + ' - 天猫旗舰店',
                    image: 'https://via.placeholder.com/80x80/f5f5f5/999?text=天猫',
                    currentPrice: 899,
                    lowestPrice: 799,
                    platform: '天猫',
                    skuId: 'TM' + Date.now()
                },
                {
                    id: 2,
                    name: priceSearchKeyword.value + ' - 京东自营',
                    image: 'https://via.placeholder.com/80x80/f5f5f5/999?text=京东',
                    currentPrice: 929,
                    lowestPrice: 849,
                    platform: '京东',
                    skuId: 'JD' + Date.now()
                },
                {
                    id: 3,
                    name: priceSearchKeyword.value + ' - 拼多多百亿补贴',
                    image: 'https://via.placeholder.com/80x80/f5f5f5/999?text=拼多多',
                    currentPrice: 799,
                    lowestPrice: 799,
                    platform: '拼多多',
                    skuId: 'PDD' + Date.now()
                }
            ];
            
            // 默认选中第一个
            if (priceSearchResults.value.length > 0) {
                selectPriceProduct(priceSearchResults.value[0]);
            }
        };
        
        const selectPriceProduct = (product) => {
            currentProductPrice.value = product;
            priceSearchResults.value = [];
            updatePriceChart();
            analyzePrice();
        };
        
        const updatePriceChart = () => {
            if (!currentProductPrice.value) return;
            
            nextTick(() => {
                const chartDom = document.getElementById('priceChart');
                if (!chartDom) return;
                
                if (priceChart) {
                    priceChart.dispose();
                }
                
                priceChart = echarts.init(chartDom);
                
                // 生成模拟价格数据
                const days = timeRange.value;
                const data = [];
                const dates = [];
                const basePrice = currentProductPrice.value.currentPrice;
                
                for (let i = days; i >= 0; i--) {
                    const date = new Date();
                    date.setDate(date.getDate() - i);
                    dates.push(date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' }));
                    
                    // 模拟价格波动
                    let price = basePrice * (0.9 + Math.random() * 0.2);
                    if (i < 7) {
                        // 最近7天价格稍高（可能是先涨后降套路）
                        price *= 1.15;
                    }
                    data.push(Math.round(price));
                }
                
                const option = {
                    tooltip: {
                        trigger: 'axis',
                        formatter: function(params) {
                            return `${params[0].name}<br/>价格: ¥${params[0].value}`;
                        }
                    },
                    grid: {
                        left: '10%',
                        right: '5%',
                        top: '10%',
                        bottom: '20%'
                    },
                    xAxis: {
                        type: 'category',
                        data: dates,
                        axisLine: { lineStyle: { color: '#E5E7EB' } },
                        axisLabel: { color: '#9CA3AF', fontSize: 10 }
                    },
                    yAxis: {
                        type: 'value',
                        scale: true,
                        axisLine: { show: false },
                        axisLabel: { color: '#9CA3AF', fontSize: 10, formatter: '¥{value}' },
                        splitLine: { lineStyle: { color: '#F3F4F6' } }
                    },
                    series: [{
                        data: data,
                        type: 'line',
                        smooth: true,
                        symbol: 'circle',
                        symbolSize: 6,
                        lineStyle: {
                            color: '#0052CC',
                            width: 2
                        },
                        itemStyle: {
                            color: '#0052CC'
                        },
                        areaStyle: {
                            color: {
                                type: 'linear',
                                x: 0, y: 0, x2: 0, y2: 1,
                                colorStops: [
                                    { offset: 0, color: 'rgba(0, 82, 204, 0.2)' },
                                    { offset: 1, color: 'rgba(0, 82, 204, 0)' }
                                ]
                            }
                        },
                        markLine: {
                            silent: true,
                            data: [{
                                type: 'average',
                                name: '平均价',
                                lineStyle: { color: '#FF4D4F' }
                            }]
                        }
                    }]
                };
                
                priceChart.setOption(option);
                
                // 响应式调整
                window.addEventListener('resize', () => {
                    priceChart && priceChart.resize();
                });
            });
        };
        
        const analyzePrice = () => {
            if (!currentProductPrice.value) return;
            
            const current = currentProductPrice.value.currentPrice;
            const lowest = currentProductPrice.value.lowestPrice;
            
            // 计算价格趋势
            if (current < lowest) {
                priceTrend.value = { text: '下降趋势', class: 'down' };
            } else if (current > lowest * 1.1) {
                priceTrend.value = { text: '上升趋势', class: 'up' };
            } else {
                priceTrend.value = { text: '价格平稳', class: '' };
            }
            
            // 计算波动性
            const volatility = Math.abs(current - lowest) / lowest;
            if (volatility < 0.05) {
                priceVolatility.value = '低';
            } else if (volatility < 0.15) {
                priceVolatility.value = '中';
            } else {
                priceVolatility.value = '高';
            }
            
            // 计算优惠力度
            const discount = (1 - current / (lowest * 1.2)) * 100;
            if (discount > 20) {
                discountLevel.value = '大优惠';
            } else if (discount > 10) {
                discountLevel.value = '优惠';
            } else {
                discountLevel.value = '一般';
            }
            
            // 检测先涨后降套路
            priceManipulationDetected.value = (current > lowest * 1.2) && (Math.random() > 0.5);
        };
        
        const setPriceAlert = () => {
            if (!isLoggedIn.value) {
                showAuthOverlay.value = true;
                return;
            }
            
            if (!targetPrice.value || targetPrice.value <= 0) {
                showToast('请输入有效的目标价格', 'fail');
                return;
            }
            
            userStats.alerts++;
            showToast(`已设置价格提醒: ¥${targetPrice.value}`, 'success');
            
            // 模拟保存提醒
            const alerts = JSON.parse(localStorage.getItem('banghaoshu_price_alerts') || '[]');
            alerts.push({
                product: currentProductPrice.value,
                targetPrice: targetPrice.value,
                createTime: new Date().toISOString()
            });
            localStorage.setItem('banghaoshu_price_alerts', JSON.stringify(alerts));
        };
        
        // 优惠券方法
        const filterCoupons = () => {
            // 触发计算属性更新
        };
        
        const goToCouponDetail = (coupon) => {
            showSearchPageFlag.value = false;
            activeTab.value = 'coupons';
            couponSearchKeyword.value = coupon.name;
        };
        
        const calculateSavings = () => {
            if (!calcOriginalPrice.value) return 0;
            
            const original = parseFloat(calcOriginalPrice.value);
            let savings = 0;
            
            selectedCoupons.value.forEach(id => {
                const coupon = availableCoupons.value.find(c => c.id === id);
                if (coupon) {
                    savings += coupon.value;
                }
            });
            
            return Math.min(savings, Math.floor(original * 0.5)); // 最多省50%
        };
        
        const calculateFinalPrice = () => {
            if (!calcOriginalPrice.value) return 0;
            
            const original = parseFloat(calcOriginalPrice.value);
            return (original - calculateSavings()).toFixed(2);
        };
        
        // 评价分析方法
        const searchReviews = () => {
            if (!reviewSearchKeyword.value.trim()) {
                showToast('请输入商品名称', 'fail');
                return;
            }
            showToast(`正在分析 ${reviewSearchKeyword.value} 的评价`, 'success');
        };
        
        // 个人中心方法
        const goToFavorites = () => {
            if (!isLoggedIn.value) {
                showAuthOverlay.value = true;
                return;
            }
            showToast('我的收藏', 'success');
        };
        
        const goToPriceAlerts = () => {
            if (!isLoggedIn.value) {
                showAuthOverlay.value = true;
                return;
            }
            showToast('价格提醒设置', 'success');
        };
        
        const goToMyCoupons = () => {
            if (!isLoggedIn.value) {
                showAuthOverlay.value = true;
                return;
            }
            showToast('我的优惠券', 'success');
        };
        
        const goToHistory = () => {
            if (!isLoggedIn.value) {
                showAuthOverlay.value = true;
                return;
            }
            showToast('浏览历史', 'success');
        };
        
        const goToSettings = () => {
            showToast('设置', 'success');
        };
        
        const goToHelp = () => {
            showToast('帮助中心', 'success');
        };
        
        const goToFeedback = () => {
            showToast('意见反馈', 'success');
        };
        
        const goToAbout = () => {
            showToast('关于帮好手 v1.0.0', 'success');
        };
        
        // ==================== 生命周期 ====================
        
        onMounted(() => {
            // 恢复登录状态
            const savedUser = localStorage.getItem('banghaoshou_user');
            if (savedUser) {
                const userData = JSON.parse(savedUser);
                if (userData.isLoggedIn) {
                    isLoggedIn.value = true;
                    Object.assign(userInfo, userData.userInfo);
                    if (userData.stats) {
                        Object.assign(userStats, userData.stats);
                    }
                }
            }
            
            // 恢复搜索历史
            const savedHistory = localStorage.getItem('banghaoshou_search_history');
            if (savedHistory) {
                searchHistory.value = JSON.parse(savedHistory);
            }
            
            // 初始化价格图表
            setTimeout(() => {
                if (currentProductPrice.value) {
                    updatePriceChart();
                }
            }, 100);
        });
        
        // 监听标签页变化
        watch(activeTab, (newTab) => {
            if (newTab === 'price' && currentProductPrice.value) {
                nextTick(() => {
                    updatePriceChart();
                });
            }
        });
        
        // ==================== 返回模板数据 ====================
        
        return {
            // 认证相关
            isLoggedIn,
            requireLogin,
            showAuthOverlay,
            authMode,
            authLoading,
            smsCountdown,
            loginForm,
            registerForm,
            userInfo,
            userStats,
            handleLogin,
            handleRegister,
            handleLogout,
            sendSmsCode,
            
            // 标签页
            activeTab,
            
            // 搜索相关
            showSearchPageFlag,
            globalSearchKeyword,
            searchHistory,
            hotSearches,
            globalSearchResults,
            showSearchPage,
            clearSearchHistory,
            performGlobalSearch,
            goToProduct,
            
            // 首页
            scenarios,
            dailyPicks,
            hotCoupons,
            goToCoupons,
            claimCoupon,
            goToScenario,
            getPlatformType,
            
            // 对比页
            compareScenario,
            compareScenarios,
            compareList,
            compareParams,
            showComparisonResult,
            showProductPickerFlag,
            productPickerSearch,
            productPickerResults,
            currentPickerIndex,
            showProductPicker,
            searchForPicker,
            selectProductForCompare,
            removeCompareItem,
            loadComparisonData,
            generateComparison,
            getComparisonClass,
            
            // 价格曲线页
            priceSearchKeyword,
            selectedPlatforms,
            allPlatforms,
            timeRange,
            currentProductPrice,
            priceSearchResults,
            targetPrice,
            priceTrend,
            priceVolatility,
            discountLevel,
            priceManipulationDetected,
            togglePlatform,
            searchPrice,
            selectPriceProduct,
            updatePriceChart,
            analyzePrice,
            setPriceAlert,
            
            // 优惠券页
            couponSearchKeyword,
            couponCategory,
            coupons,
            filteredCoupons,
            availableCoupons,
            selectedCoupons,
            calcOriginalPrice,
            filterCoupons,
            goToCouponDetail,
            calculateSavings,
            calculateFinalPrice,
            
            // 评价分析页
            reviewSearchKeyword,
            currentReviewProduct,
            searchReviews,
            
            // 个人中心
            goToFavorites,
            goToPriceAlerts,
            goToMyCoupons,
            goToHistory,
            goToSettings,
            goToHelp,
            goToFeedback,
            goToAbout,
            
            // 提示消息
            toast
        };
    }
});

// 使用Vant组件
app.use(vant);

// 挂载应用
app.mount('#app');

// 控制台欢迎信息
console.log('%c帮好手 - 智能购物助手', 'color: #0052CC; font-size: 20px; font-weight: bold;');
console.log('%c没有难购物，只有不想动', 'color: #FF4D4F; font-size: 14px;');
console.log('版本: 1.0.0');
console.log('技术支持: MiniMax Agent');
