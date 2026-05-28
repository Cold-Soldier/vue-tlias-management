<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import axios from 'axios'

const pageNum = ref(1)
const pageSize = ref(10)
const total = ref(0)

const searchForm = reactive({
  name: '',
  begin: '',
  end: ''
})

const tableData = ref([])
const loading = ref(false)

const dialogVisible = ref(false)
const dialogTitle = ref('')
const isEdit = ref(false)

const formData = reactive({
  id: null,
  name: '',
  room: '',
  beginDate: '',
  endDate: '',
  masterId: null,
  subject: null
})

const teacherList = ref([])

const subjectOptions = [
  { label: 'Java', value: 1 },
  { label: '前端', value: 2 },
  { label: '大数据', value: 3 },
  { label: 'Python', value: 4 },
  { label: 'Go', value: 5 },
  { label: '嵌入式', value: 6 }
]

const rules = {
  name: [{ required: true, message: '请输入班级名称', trigger: 'blur' }],
  room: [{ required: true, message: '请输入教室', trigger: 'blur' }],
  beginDate: [{ required: true, message: '请选择开课时间', trigger: 'change' }],
  endDate: [{ required: true, message: '请选择结课时间', trigger: 'change' }],
  masterId: [{ required: true, message: '请选择班主任', trigger: 'change' }],
  subject: [{ required: true, message: '请选择学科', trigger: 'change' }]
}

const formRef = ref(null)

const getClazzList = async () => {
  loading.value = true
  try {
    const params = {
      page: pageNum.value,
      pageSize: pageSize.value,
      name: searchForm.name || undefined,
      begin: searchForm.begin || undefined,
      end: searchForm.end || undefined
    }
    
    const res = await axios.get('/clazzs', { params })
    
    if (res.data.code === 1) {
      tableData.value = res.data.data.rows || []
      total.value = res.data.data.total || 0
    } else {
      ElMessage.error(res.data.msg || '获取班级列表失败')
    }
  } catch (error) {
    console.error('获取班级列表失败:', error)
    ElMessage.error('获取班级列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pageNum.value = 1
  getClazzList()
}

const handleReset = () => {
  searchForm.name = ''
  searchForm.begin = ''
  searchForm.end = ''
  pageNum.value = 1
  getClazzList()
}

const handlePageChange = (page) => {
  pageNum.value = page
  getClazzList()
}

const handleSizeChange = (size) => {
  pageSize.value = size
  pageNum.value = 1
  getClazzList()
}

const handleAdd = () => {
  dialogTitle.value = '新增班级'
  isEdit.value = false
  resetForm()
  dialogVisible.value = true
}

const handleEdit = (row) => {
  dialogTitle.value = '编辑班级'
  isEdit.value = true
  
  Object.assign(formData, {
    id: row.id,
    name: row.name,
    room: row.room,
    beginDate: row.beginDate,
    endDate: row.endDate,
    masterId: row.masterId,
    subject: row.subject
  })
  
  dialogVisible.value = true
}

const handleDelete = (row) => {
  ElMessageBox.confirm('确定要删除该班级吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      const res = await axios.delete(`/clazzs/${row.id}`)
      
      if (res.data.code === 1) {
        ElMessage.success('删除成功')
        getClazzList()
      } else {
        ElMessage.error(res.data.msg || '删除失败')
      }
    } catch (error) {
      console.error('删除失败:', error)
      ElMessage.error('删除失败')
    }
  }).catch(() => {})
}

const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (valid) {
      try {
        let res
        if (isEdit.value) {
          res = await axios.put('/clazzs', formData)
        } else {
          res = await axios.post('/clazzs', formData)
        }
        
        if (res.data.code === 1) {
          ElMessage.success(isEdit.value ? '修改成功' : '新增成功')
          dialogVisible.value = false
          getClazzList()
        } else {
          ElMessage.error(res.data.msg || '操作失败')
        }
      } catch (error) {
        console.error('操作失败:', error)
        ElMessage.error('操作失败')
      }
    }
  })
}

const handleClose = () => {
  dialogVisible.value = false
  resetForm()
}

const resetForm = () => {
  Object.assign(formData, {
    id: null,
    name: '',
    room: '',
    beginDate: '',
    endDate: '',
    masterId: null,
    subject: null
  })
  
  if (formRef.value) {
    formRef.value.clearValidate()
  }
}

const getTeacherList = async () => {
  try {
    const res = await axios.get('/emps/list')
    
    if (res.data.code === 1) {
      teacherList.value = res.data.data || []
    }
  } catch (error) {
    console.error('获取班主任列表失败:', error)
  }
}


const formatDate = (date) => {
  if (!date) return '-'
  return date.split('T')[0]
}

const getSubjectName = (subject) => {
  const option = subjectOptions.find(item => item.value === subject)
  return option ? option.label : '-'
}

const getStatusType = (status) => {
  const typeMap = {
    '未开班': 'info',
    '在读': 'success',
    '已结课': 'warning'
  }
  return typeMap[status] || 'info'
}

onMounted(() => {
  getClazzList()
  getTeacherList()
})
</script>

<template>
  <div class="clazz-container">
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="班级名称">
          <el-input
            v-model="searchForm.name"
            placeholder="请输入班级名称"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        
        <el-form-item label="开课时间">
          <el-date-picker
            v-model="searchForm.begin"
            type="date"
            placeholder="开始日期"
            value-format="YYYY-MM-DD"
            style="width: 150px"
          />
        </el-form-item>
        
        <el-form-item label="至">
          <el-date-picker
            v-model="searchForm.end"
            type="date"
            placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 150px"
          />
        </el-form-item>
        
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="table-card">
      <div class="toolbar">
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon>
          新增班级
        </el-button>
      </div>

      <el-table
        :data="tableData"
        v-loading="loading"
        border
        stripe
        style="width: 100%"
      >
        <el-table-column type="index" label="序号" width="60" align="center" />
        
        <el-table-column prop="name" label="班级名称" min-width="150" />
        
        <el-table-column prop="room" label="教室" width="100" align="center" />
        
        <el-table-column prop="beginDate" label="开课时间" width="120" align="center">
          <template #default="{ row }">
            {{ formatDate(row.beginDate) }}
          </template>
        </el-table-column>
        
        <el-table-column prop="endDate" label="结课时间" width="120" align="center">
          <template #default="{ row }">
            {{ formatDate(row.endDate) }}
          </template>
        </el-table-column>
        
        <el-table-column prop="masterName" label="班主任" width="100" align="center" />
        
        <el-table-column prop="subject" label="学科" width="100" align="center">
          <template #default="{ row }">
            {{ getSubjectName(row.subject) }}
          </template>
        </el-table-column>
        
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ row.status }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="180" align="center" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              @click="handleEdit(row)"
            >
              编辑
            </el-button>
            <el-button
              type="danger"
              size="small"
              @click="handleDelete(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination">
        <el-pagination
          v-model:current-page="pageNum"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
      @close="handleClose"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="100px"
      >
        <el-form-item label="班级名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入班级名称" />
        </el-form-item>
        
        <el-form-item label="教室" prop="room">
          <el-input v-model="formData.room" placeholder="请输入教室" />
        </el-form-item>
        
        <el-form-item label="开课时间" prop="beginDate">
          <el-date-picker
            v-model="formData.beginDate"
            type="date"
            placeholder="请选择开课时间"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>
        
        <el-form-item label="结课时间" prop="endDate">
          <el-date-picker
            v-model="formData.endDate"
            type="date"
            placeholder="请选择结课时间"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>
        
        <el-form-item label="班主任" prop="masterId">
          <el-select
            v-model="formData.masterId"
            placeholder="请选择班主任"
            style="width: 100%"
            filterable
          >
            <el-option
              v-for="teacher in teacherList"
              :key="teacher.id"
              :label="teacher.name"
              :value="teacher.id"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="学科" prop="subject">
          <el-select
            v-model="formData.subject"
            placeholder="请选择学科"
            style="width: 100%"
          >
            <el-option
              v-for="option in subjectOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.clazz-container {
  padding: 20px;
}

.search-card {
  margin-bottom: 20px;
}

.table-card {
  margin-bottom: 20px;
}

.toolbar {
  margin-bottom: 20px;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
