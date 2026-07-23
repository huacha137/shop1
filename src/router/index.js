import Vue from 'vue'
import Router from 'vue-router'
import Shop from '@/views/Shop.vue'
import Product from '@/views/Product.vue'
import User from '@/views/User.vue'
import Cart from '@/views/Cart.vue'
import Order from '@/views/Order.vue'
import Login from '@/views/Login.vue'
import ProductDetail from '@/views/ProductDetail.vue'
import UserCart from '@/views/UserCart.vue'

Vue.use(Router)

// ========== 关键：解决重复导航爆红 ==========
const originalPush = Router.prototype.push
Router.prototype.push = function push(location) {
  return originalPush.call(this, location).catch(err => {
    // 只忽略 NavigationDuplicated，其他错误正常抛
    if (err.name !== 'NavigationDuplicated') {
      throw err
    }
  })
}

const router = new Router({
  mode: 'history',
  routes: [
    { path: '/', redirect: '/login' },
    { path: '/login', component: Login },
    { path: '/shop', component: Shop },
    { path: '/product', component: Product },
    { path: '/user', component: User },
    { path: '/cart', component: Cart },
    { path: '/order', component: Order },
    { path: '/product/:id', component: ProductDetail },
    { path: '/user-cart', component: UserCart },
  ]
})

// 权限守卫（优化后）
router.beforeEach((to, from, next) => {
  // 游客可访问的页面
  const publicPages = ['/login', '/shop']
  // 商品详情也允许游客看
  if (publicPages.includes(to.path) || to.path.startsWith('/product/')) {
    return next()
  }

  // 其余页面需要登录
  const role = localStorage.getItem('role')
  if (!role) {
    return next('/login')
  }

  next()
})

export default router