<template>
  <div class="shop-page">
    <div class="shop-header">
      <h2 class="title">商品商城</h2>
      <el-input
        v-model="keyword"
        placeholder="搜索商品"
        prefix-icon="el-icon-search"
        @input="doSearch"
        style="width: 350px"
      />
      <div class="header-buttons">
        <el-button type="primary" icon="el-icon-shopping-cart" @click="goCart">
          我的购物车
        </el-button>

        <div class="user-dropdown">
          <div class="avatar">👤</div>
          <div class="dropdown-list">
            <div @click="$router.push('/shop')">商城主页</div>
            <div @click="logout">退出登录</div>
          </div>
        </div>
      </div>
    </div>

    <div class="goods-container">
      <div class="goods-item" v-for="p in showList" :key="p.id">
        <img 
          :src="getProductFirstImg(p)" 
          alt="商品图片" 
          @click="goDetail(p.id)"
          style="cursor: pointer;"
        >
        <div class="info">
          <h3>{{ p.name }}</h3>
          <p class="desc">{{ p.description || '暂无描述' }}</p>
          <p class="price">¥{{ p.price.toFixed(2) }}</p>
          <el-button type="primary" block @click="addToCart(p)">加入购物车</el-button>
        </div>
      </div>
      <div v-if="showList.length === 0" class="empty">暂无商品</div>
    </div>
  </div>
</template>

<script>
import productApi from '@/api/product.js'
import cartApi from '@/api/cart.js'
import { getProductFirstImg } from '@/utils/imgUtil'

export default {
  name: 'Shop',
  data() {
    return {
      keyword: '',
      productList: [],
      showList: []
    }
  },
  mounted() {
    this.loadProducts()
  },
  methods: {
    getProductFirstImg,
    
    async loadProducts() {
      try {
        const res = await productApi.getAllProducts()
        this.productList = res.data.data || []
        this.showList = [...this.productList]
      } catch (e) {
        this.$message.error('加载商品失败')
      }
    },
    doSearch() {
      if (!this.keyword) {
        this.showList = [...this.productList]
        return
      }
      this.showList = this.productList.filter(p =>
        p.name.toLowerCase().includes(this.keyword.toLowerCase())
      )
    },
    async addToCart(product) {
      const userId = localStorage.getItem('userId')
      if (!userId) {
        this.$message.warning('请先登录')
        this.$router.push('/login')
        return
      }

      try {
        await cartApi.addCart({
          userId: Number(userId),
          productId: product.id,
          quantity: 1
        })
        this.$message.success('加入购物车成功')
      } catch (e) {
        console.error(e)
        this.$message.error('加入购物车失败')
      }
    },
    goCart() {
      this.$router.push('/user-cart')
    },
    logout() {
      localStorage.clear()
      this.$message.success('退出成功')
      this.$router.push('/login')
    },
    goDetail(id) {
      this.$router.push('/product-detail/' + id)
    }
  }
}
</script>

<style scoped>
.shop-page {
  background: #f5f5f5;
  min-height: 100vh;
}
.shop-header {
  background: #ff5000;
  color: white;
  padding: 16px 30px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.title { margin: 0; font-size: 18px; }
.header-buttons {
  display: flex;
  align-items: center;
  gap: 18px;
}
.goods-container {
  max-width: 1300px;
  margin: 30px auto;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 16px;
  padding: 0 20px;
}
.goods-item {
  background: white;
  border-radius: 8px;
  overflow: hidden;
}
.goods-item img {
  width: 100%;
  height: 220px;
  object-fit: cover;
}
.info { padding: 12px; }
.desc {
  font-size: 12px;
  color: #999;
  margin: 6px 0;
}
.price {
  color: #ff5000;
  font-size: 18px;
  font-weight: bold;
  margin: 8px 0;
}
.empty {
  grid-column: 1/-1;
  text-align: center;
  padding: 60px 0;
  color: #999;
}

.user-dropdown {
  position: relative;
  cursor: pointer;
}
.avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #fff;
  color: #ff5000;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
}

.dropdown-list {
  position: absolute;
  top: 45px;
  right: 0;
  background: #fff;
  color: #333;
  width: 110px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  visibility: hidden;
  opacity: 0;
  transition: all 0.3s ease;
  transition-delay: 0s, 2s;
}
.user-dropdown:hover .dropdown-list {
  visibility: visible;
  opacity: 1;
  transition-delay: 0s;
}

.dropdown-list div {
  padding: 10px;
  text-align: center;
}
.dropdown-list div:hover {
  background: #f5f5f5;
}
</style>