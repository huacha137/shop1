<template>
  <div style="padding: 20px;">
    <h2>商品管理（管理员）</h2>
    <el-divider></el-divider>

    <el-form ref="productForm" :model="productForm" label-width="100px" inline>
      <el-form-item label="商品名称">
        <el-input v-model="productForm.name"></el-input>
      </el-form-item>
      <el-form-item label="商品描述">
        <el-input v-model="productForm.description"></el-input>
      </el-form-item>
      <el-form-item label="商品价格">
        <el-input v-model.number="productForm.price"></el-input>
      </el-form-item>
      <el-form-item label="商品库存">
        <el-input v-model.number="productForm.stock"></el-input>
      </el-form-item>

      <el-form-item label="商品分类">
        <el-input
          v-model="productForm.category"
          placeholder="多个分类用逗号分隔"
          style="width:280px"
        />
        <el-button type="primary" size="mini" @click="openAddCategoryDialog">
          + 添加分类
        </el-button>
      </el-form-item>

      <el-form-item label="商品标签">
        <el-checkbox-group v-model="productForm.tags">
          <el-checkbox label="电脑"/><el-checkbox label="配件"/><el-checkbox label="办公"/><el-checkbox label="文具"/>
          <el-checkbox label="家电"/><el-checkbox label="手机"/><el-checkbox label="通信"/><el-checkbox label="数码"/>
          <el-checkbox label="工业品"/><el-checkbox label="商业"/><el-checkbox label="农业"/><el-checkbox label="定制"/>
          <el-checkbox label="家具"/><el-checkbox label="家装"/><el-checkbox label="家居"/><el-checkbox label="厨具"/>
          <el-checkbox label="女装"/><el-checkbox label="男装"/><el-checkbox label="内衣"/><el-checkbox label="配饰"/>
          <el-checkbox label="女鞋"/><el-checkbox label="男鞋"/><el-checkbox label="运动"/><el-checkbox label="户外"/>
          <el-checkbox label="汽车"/><el-checkbox label="珠宝"/><el-checkbox label="文玩"/><el-checkbox label="箱包"/>
          <el-checkbox label="食品"/><el-checkbox label="鲜花"/><el-checkbox label="酒水"/><el-checkbox label="健康"/>
          <el-checkbox label="母婴"/><el-checkbox label="童装"/><el-checkbox label="玩具"/><el-checkbox label="宠物"/>
          <el-checkbox label="美妆"/><el-checkbox label="个护"/><el-checkbox label="娱乐"/><el-checkbox label="图书"/>
        </el-checkbox-group>
      </el-form-item>

      <el-form-item label="商品规格">
        <div v-for="(spec, index) in productForm.specs" :key="index" style="display: flex; align-items: center; margin-bottom: 10px;">
          <el-input v-model="spec.name" placeholder="规格名称（如：颜色）" style="width: 150px; margin-right: 10px;"></el-input>
          <el-input v-model="spec.value" placeholder="规格值（如：红色）" style="width: 150px; margin-right: 10px;"></el-input>
          <el-button type="danger" size="mini" @click="removeSpec(index)">删除</el-button>
        </div>
        <el-button type="primary" size="mini" @click="addSpec">+ 添加规格</el-button>
      </el-form-item>

      <el-form-item label="封面图片">
        <el-button type="success" size="small" @click="openCoverFile">选择封面图</el-button>
        <input ref="coverInp" type="file" accept="image/*" style="display: none" @change="onSelectCover" />
      </el-form-item>
      <el-form-item label="封面预览">
        <img v-if="coverPreview" :src="coverPreview" style="width:80px;height:80px;object-fit:cover">
      </el-form-item>
      <el-form-item label="封面URL">
        <el-input v-model="productForm.imageUrl" style="width:250px" readonly></el-input>
      </el-form-item>

      <el-form-item label="展示图片">
        <el-button type="success" size="small" @click="openDetailFile">选择展示图(可多选)</el-button>
        <input ref="detailInp" type="file" accept="image/*" style="display: none" @change="onSelectDetail" multiple />
      </el-form-item>
      <el-form-item label="展示图预览">
        <div style="display: flex; gap: 5px;">
          <img v-for="(img, idx) in detailPreview" :key="idx" :src="img" style="width:80px;height:80px;object-fit:cover">
        </div>
      </el-form-item>
      <el-form-item label="展示图URL">
        <el-input v-model="productForm.images" style="width:350px" readonly></el-input>
      </el-form-item>

      <el-form-item>
        <el-button type="primary" @click="addOrUpdateProduct">保存</el-button>
        <el-button @click="resetForm">重置</el-button>
      </el-form-item>
    </el-form>

    <el-table :data="productList" border style="width:100%;margin-top:20px">
      <el-table-column prop="id" label="ID" width="80"></el-table-column>
      
      <el-table-column label="封面图" width="100">
        <template slot-scope="scope">
          <img 
            :src="getBestImageUrl(scope.row)" 
            style="width:80px;height:80px;object-fit:cover"
          >
        </template>
      </el-table-column>

      <el-table-column prop="name" label="商品名"></el-table-column>
      <el-table-column prop="description" label="描述"></el-table-column>
      <el-table-column label="分类" min-width="180">
        <template slot-scope="scope">
          <el-tag v-for="c in (scope.row.category || '').split(',').filter(x=>x)" :key="c" type="success" size="small" style="margin-right:4px">{{ c }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="标签">
        <template slot-scope="scope">
          <el-tag v-for="t in (scope.row.tags || '').split(',').filter(x => x)" :key="t" type="primary" size="small" style="margin-right:4px;">{{ t }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="规格" min-width="200">
        <template slot-scope="scope">
          <el-tag v-for="(spec, idx) in parseSpecs(scope.row.specs)" :key="idx" size="small" style="margin-right:4px;">
            {{ spec.name }}: {{ spec.value }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="price" label="价格"></el-table-column>
      <el-table-column prop="stock" label="库存"></el-table-column>
      <el-table-column label="操作">
        <template slot-scope="scope">
          <el-button size="small" type="primary" @click="editProduct(scope.row)">编辑</el-button>
          <el-button size="small" type="danger" @click="deleteProduct(scope.row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog title="添加新分类" :visible.sync="categoryDialog" width="400px">
      <el-input v-model="newCategory" placeholder="请输入分类名称" style="width:100%"/>
      <div style="text-align:right;margin-top:15px;">
        <el-button @click="categoryDialog = false">取消</el-button>
        <el-button type="primary" @click="confirmAddCategory">确认添加</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import productApi from '@/api/product.js';
import { getProductFirstImg } from '@/utils/imgUtil';

export default {
  data() {
    return {
      productForm: {
        id: null, name: '', description: '', price: 0, stock: 0,
        imageUrl: '', images: '', tags: [], category: '',
        specs: []
      },
      productList: [],
      coverPreview: '',
      detailPreview: [],
      categoryDialog: false,
      newCategory: ''
    }
  },
  mounted() {
    this.getList();
  },
  activated() {
    this.getList();
  },
  methods: {
    getBestImageUrl(row) {
      return getProductFirstImg(row);
    },

    async getList() {
      try {
        const res = await productApi.getAllProducts();
        if (res.data.code === 200) {
          this.productList = res.data.data || [];
        }
      } catch (e) {
        console.error(e);
      }
    },

    async addOrUpdateProduct() {
      try {
        const tagsStr = this.productForm.tags && this.productForm.tags.length > 0
          ? this.productForm.tags.join(',') : '';

        const specsStr = JSON.stringify(this.productForm.specs);

        let submitData = {
          ...this.productForm,
          tags: tagsStr,
          specs: specsStr
        }

        if (this.productForm.id) {
          await productApi.updateProduct(submitData);
        } else {
          await productApi.addProduct(submitData);
        }

        this.$message.success("操作成功");
        this.getList();
        this.resetForm();
      } catch (e) {
        console.error("保存失败", e);
        this.$message.error("保存失败");
      }
    },

    editProduct(row) {
      this.productForm = {
        ...row,
        tags: (row.tags || "").split(",").filter(Boolean),
        category: row.category || "",
        specs: row.specs ? JSON.parse(row.specs) : []
      };

      this.coverPreview = getProductFirstImg(row);
      this.detailPreview = [];
      if (row.images) {
        this.detailPreview = row.images.split(',').map(item => getProductFirstImg({ images: item }));
      }

      this.$refs.coverInp.value = "";
      this.$refs.detailInp.value = "";
    },

    async deleteProduct(id) {
      await productApi.deleteProduct(id);
      this.$message.success("删除成功");
      this.getList();
    },

    resetForm() {
      this.productForm = {
        id: null, name: "", description: "", price: 0, stock: 0,
        imageUrl: "", images: "", tags: [], category: "",
        specs: []
      };
      this.coverPreview = "";
      this.detailPreview = [];
      this.$refs.coverInp.value = "";
      this.$refs.detailInp.value = "";
    },

    openCoverFile() {
      this.$refs.coverInp.click();
    },
    async onSelectCover(e) {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (e) => { this.coverPreview = e.target.result; };
      reader.readAsDataURL(file);

      const formData = new FormData();
      formData.append("file", file);

      try {
        const res = await this.$axios.post("http://localhost:8081/file/upload", formData);
        this.productForm.imageUrl = res.data;
        this.$message.success("封面上传成功");
      } catch (err) {
        console.error(err)
        this.$message.error("封面上传失败");
      }
    },

    openDetailFile() {
      this.$refs.detailInp.click();
    },
    async onSelectDetail(e) {
      const files = Array.from(e.target.files);
      if (files.length === 0) return;

      this.detailPreview = [];
      let urlList = [];

      for (let file of files) {
        const reader = new FileReader();
        reader.onload = (e) => { this.detailPreview.push(e.target.result); };
        reader.readAsDataURL(file);

        const formData = new FormData();
        formData.append("file", file);
        try {
          const res = await this.$axios.post("http://localhost:8081/file/upload", formData);
          urlList.push(res.data);
        } catch (err) {
          console.error(err)
          this.$message.error("展示图上传失败");
        }
      }

      this.productForm.images = urlList.join(',');
      this.$message.success("展示图上传完成");
    },

    openAddCategoryDialog() {
      this.newCategory = "";
      this.categoryDialog = true;
    },
    confirmAddCategory() {
      if (!this.newCategory) return;
      const cat = this.newCategory.trim();
      this.productForm.category = this.productForm.category ? this.productForm.category + "," + cat : cat;
      this.newCategory = "";
      this.categoryDialog = false;
    },

    addSpec() {
      this.productForm.specs.push({
        name: '',
        value: ''
      });
    },

    removeSpec(index) {
      this.productForm.specs.splice(index, 1);
    },

    parseSpecs(specsStr) {
      if (!specsStr) return [];
      try {
        return JSON.parse(specsStr);
      } catch (e) {
        return [];
      }
    }
  }
};
</script>