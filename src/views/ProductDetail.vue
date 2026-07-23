<template>
  <div class="detail-page" style="max-width: 1200px; margin: 40px auto; padding: 0 20px;">
    <div style="display: flex; gap: 40px; flex-wrap: wrap;">

      <!-- 左侧轮播图 -->
      <div style="flex: 1; min-width: 400px;">
        <div style="position: relative; width: 400px; height: 400px; border: 1px solid #eee;">
          <img :src="currentImage" style="width: 100%; height: 100%; object-fit: cover;">

          <!-- 左右切换按钮（多图时显示） -->
          <button
            v-if="imageList.length > 1"
            @click="prevImage"
            style="position: absolute; left: 10px; top: 50%; transform: translateY(-50%); width: 40px; height: 40px; background: rgba(0,0,0,0.5); color: #fff; border: none; border-radius: 50%; cursor: pointer;">
            ←
          </button>
          <button
            v-if="imageList.length > 1"
            @click="nextImage"
            style="position: absolute; right: 10px; top: 50%; transform: translateY(-50%); width: 40px; height: 40px; background: rgba(0,0,0,0.5); color: #fff; border: none; border-radius: 50%; cursor: pointer;">
            →
          </button>
        </div>

        <!-- 缩略图（多图时显示） -->
        <div style="display: flex; gap: 10px; margin-top: 10px;" v-if="imageList.length > 1">
          <div
            v-for="(img, i) in imageList"
            :key="i"
            @click="currentIndex = i"
            style="width: 60px; height: 60px; cursor: pointer; border: 2px solid #eee;"
            :style="{ borderColor: i === currentIndex ? '#ff5000' : '#eee' }">
            <img :src="img" style="width: 100%; height: 100%; object-fit: cover;">
          </div>
        </div>
      </div>

      <!-- 右侧商品信息 -->
      <div style="flex: 1; min-width: 300px;">
        <h1 style="font-size: 26px; margin-bottom: 10px;">{{ product.name }}</h1>

        <div style="margin: 10px 0;">
          <strong>分类：</strong>
          <el-tag v-for="c in categoryArr" :key="c" type="success" size="small" style="margin-right: 6px">
            {{ c }}
          </el-tag>
        </div>

        <div style="margin: 10px 0;">
          <strong>标签：</strong>
          <el-tag v-for="t in tagArr" :key="t" type="primary" size="small" style="margin-right: 6px">
            {{ t }}
          </el-tag>
        </div>

        <p style="color: #666; margin: 20px 0;">{{ product.description }}</p>
        <div style="font-size: 30px; color: #ff5000; font-weight: bold; margin: 20px 0;">
          ¥{{ product.price }}
        </div>
        <div style="color: #666;">库存：{{ product.stock }} 件</div>

        <!-- 🔴 新增：商品规格选择 -->
        <div style="margin: 20px 0;" v-if="specsArr.length > 0">
          <strong>商品规格：</strong>
          <div style="margin-top: 10px;">
            <div v-for="(specGroup, groupIndex) in groupedSpecs" :key="groupIndex" style="margin-bottom: 10px;">
              <span style="margin-right: 10px;">{{ specGroup.name }}：</span>
              <el-radio-group v-model="selectedSpecs[groupIndex]" size="small">
                <el-radio-button v-for="(value, valueIndex) in specGroup.values" :key="valueIndex" :label="value">
                  {{ value }}
                </el-radio-button>
              </el-radio-group>
            </div>
          </div>
        </div>

        <el-button type="primary" size="large" @click="addCart" style="margin-top: 30px;">
          加入购物车
        </el-button>
      </div>
    </div>
  </div>
</template>

<script>
import productApi from '@/api/product.js'
// ✅ 引入你的图片格式化工具
import { formatImgUrl } from '@/utils/imgUtil'

export default {
  data() {
    return {
      product: {},
      imageList: [],
      currentIndex: 0,
      timer: null,
      selectedSpecs: {}
    }
  },
  computed: {
    currentImage() {
      return this.imageList[this.currentIndex] || 'https://via.placeholder.com/400'
    },
    tagArr() {
      return (this.product.tags || '').split(',').filter(x => x)
    },
    categoryArr() {
      return (this.product.category || '').split(',').filter(x => x)
    },
    specsArr() {
      if (!this.product.specs) return [];
      try {
        return JSON.parse(this.product.specs);
      } catch (e) {
        return [];
      }
    },
    groupedSpecs() {
      const groups = {};
      this.specsArr.forEach(spec => {
        if (!groups[spec.name]) {
          groups[spec.name] = {
            name: spec.name,
            values: []
          };
        }
        if (!groups[spec.name].values.includes(spec.value)) {
          groups[spec.name].values.push(spec.value);
        }
      });
      return Object.values(groups);
    }
  },
  mounted() {
    this.loadData()
  },
  beforeDestroy() {
    clearInterval(this.timer)
  },
  methods: {
    async loadData() {
      const id = this.$route.params.id
      const res = await productApi.getProductById(id)
      this.product = res.data.data

      // ✅ 核心修复：所有图片自动走 imgUtil 格式化
      this.imageList = [];
      if (this.product.images?.trim()) {
        this.imageList = this.product.images
          .split(',')
          .map(item => formatImgUrl(item.trim()))
          .filter(Boolean);
      }

      // 没有多图就用封面图
      if (this.imageList.length === 0) {
        this.imageList = [formatImgUrl(this.product.imageUrl)];
      }

      // 初始化规格
      this.groupedSpecs.forEach((group, index) => {
        this.selectedSpecs[index] = group.values[0];
      });

      this.autoPlay()
    },
    prevImage() {
      this.currentIndex = (this.currentIndex - 1 + this.imageList.length) % this.imageList.length
    },
    nextImage() {
      this.currentIndex = (this.currentIndex + 1) % this.imageList.length
    },
    autoPlay() {
      if (this.imageList.length <= 1) return
      this.timer = setInterval(() => {
        this.nextImage()
      }, 3000)
    },
    async addCart() {
      const userId = localStorage.getItem('userId')
      if (!userId) {
        this.$message.warning('请先登录')
        return
      }
      
      await this.$axios.post('/cart', {
        userId: +userId,
        productId: this.product.id,
        quantity: 1,
        specs: this.selectedSpecs
      })
      this.$message.success('加入购物车成功')
    }
  }
}
</script>