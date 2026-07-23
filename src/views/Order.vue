<template>
  <div>
    <h2>订单管理</h2>
    <el-form inline style="margin-bottom:20px">
      <el-form-item label="用户ID">
        <el-input v-model="userId" placeholder="用户ID" style="width:120px"></el-input>
      </el-form-item>
      <el-button @click="getList">查询我的订单</el-button>
      <el-button type="primary" @click="create">提交订单（购物车→订单）</el-button>
    </el-form>

    <el-table :data="list" border stripe empty-text="暂无订单数据">
      <el-table-column prop="id" label="订单ID"></el-table-column>
      <el-table-column prop="userId" label="用户ID"></el-table-column>
      <el-table-column prop="status" label="状态">
        <template slot-scope="scope">
          {{ scope.row.status === 0 ? '待支付' : '已完成' }}
        </template>
      </el-table-column>
      <el-table-column prop="createTime" label="创建时间"></el-table-column>
    </el-table>
  </div>
</template>

<script>
import orderApi from '@/api/order.js'
import cartApi from '@/api/cart.js'

export default {
  data() {
    return { userId: '', list: [] }
  },
  activated() {
    if (this.userId) {
      this.getList()
    }
  },
  methods: {
    async getList() {
      if (!this.userId) return this.$message.warning('请输入用户ID')
      try {
        const res = await orderApi.getByUser(this.userId)
        if (res.data.code === 200) this.list = res.data.data
      } catch (e) {
        console.error(e)
        this.$message.error('查询订单失败')
      }
    },
    async create() {
      if (!this.userId) return this.$message.warning('请输入用户ID')
      try {
        // 强校验：先查购物车是否有数据
        const cartRes = await cartApi.getAllCarts(this.userId);
        if (!cartRes.data.data || cartRes.data.data.length === 0) {
          this.$message.error('购物车为空，无法创建订单');
          return;
        }

        // 校验通过，再调用后端接口
        await orderApi.create(this.userId)
        this.$message.success('订单创建成功')
        this.getList()
      } catch (e) {
        console.error(e)
        this.$message.error('创建订单失败')
      }
    }
  }
}
</script>