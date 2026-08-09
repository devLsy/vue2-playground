<template>
  <div class="project-page">
    <div class="project-card">
      <div class="project-header">
        <div>
          <h1 class="project-title">프로젝트 관리</h1>
          <p class="project-subtitle">
            프로젝트 목록을 조회하고 관리합니다.
          </p>
        </div>
      </div>

      <!-- 검색 영역 -->
      <div class="search-area">
        <input
          v-model="keyword"
          type="text"
          class="search-input"
          placeholder="프로젝트명 또는 설명을 입력하세요."
          @keyup.enter="searchProjects"
        />

        <button
          type="button"
          class="search-button"
          @click="searchProjects"
        >
          조회
        </button>
      </div>

      <!-- 목록 -->
      <div class="table-wrapper">
        <table class="project-table">
          <thead>
            <tr>
              <th class="col-no">번호</th>
              <th>프로젝트명</th>
              <th>설명</th>
              <th class="col-date">등록일</th>
              <th class="col-date">수정일</th>
            </tr>
          </thead>

          <tbody>
            <tr
              v-for="(project, index) in projects"
              :key="project.id"
            >
              <td class="text-center">
                {{ index + 1 }}
              </td>
              <td class="project-name">
                {{ project.name }}
              </td>
              <td>
                {{ project.description }}
              </td>
              <td class="text-center">
                {{ project.createdAt }}
              </td>
              <td class="text-center">
                {{ project.updatedAt }}
              </td>
            </tr>

            <tr v-if="projects.length === 0">
              <td
                colspan="5"
                class="empty-row"
              >
                조회된 프로젝트가 없습니다.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

    <!-- 하단 정보 -->
    <div class="table-footer">
    <div>
        전체 {{ paging.totalElements }}건
    </div>

    <div class="pagination">
        <button
            class="page-button"
            :disabled="paging.page === 1"
            @click="changePage(paging.page - 1)"
            >
            이전
        </button>

        <button
            v-for="page in paging.totalPages"
            :key="page"
            class="page-button"
            :class="{ active: paging.page === page }"
            @click="changePage(page)"
            >
            {{ page }}
        </button>

        <button
            class="page-button"
            :disabled="paging.page === paging.totalPages"
            @click="changePage(paging.page + 1)"
            >
            다음
        </button>
    </div>

    <select
        v-model.number="paging.size"
        class="page-size"
        @change="changeSize"
    >
        <option :value="10">10개</option>
        <option :value="20">20개</option>
        <option :value="50">50개</option>
    </select>
    </div>      
    </div>
  </div>
</template> 

<script>
import { getProjects } from './api/projectApi'

export default {
    name: 'ProjectView',

    data() {
        return {
            keyword: '',
            projects: [],

            paging: {
                page: 1,
                size: 10,
                totalElements: 0,
                totalPages: 0
            }
        }
    },

    created() {
        this.getProjects();
    },

    methods: {
        searchProjects() {
            this.paging.page = 1
            this.getProjects()
        },

        async getProjects() {
            const response = await getProjects({ 
                keyword: this.keyword,
                page: this.paging.page,
                size: this.paging.size
            });

            this.projects = response.data.content
            this.paging.page = response.data.page
            this.paging.size = response.data.size
            this.paging.totalElements = response.data.totalElements
            this.paging.totalPages = response.data.totalPages
        },

        changePage(page) {
            if (page < 1 || page > this.paging.totalPages) {
                return
            }

            this.paging.page = page
            this.getProjects();
        },

        changeSize() {
            this.paging.page = 1
            this.getProjects();
        }        
    }
};    

</script>

<style scoped>
.project-page {
  min-height: 100vh;
  padding: 40px;
  background: #f6f7fb;
  box-sizing: border-box;
}

.project-card {
  max-width: 1200px;
  margin: 0 auto;
  padding: 32px;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 14px;
  box-shadow: 0 4px 18px rgba(0, 0, 0, 0.05);
}

.project-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 28px;
}

.project-title {
  margin: 0;
  font-size: 26px;
  font-weight: 700;
  color: #111827;
}

.project-subtitle {
  margin: 8px 0 0;
  font-size: 14px;
  color: #6b7280;
}

.search-area {
  display: flex;
  gap: 10px;
  margin-bottom: 24px;
  padding: 18px;
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
}

.search-input {
  flex: 1;
  height: 42px;
  padding: 0 14px;
  border: 1px solid #d1d5db;
  border-radius: 7px;
  outline: none;
  font-size: 14px;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.search-input:focus {
  border-color: #4f46e5;
  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);
}

.search-button {
  min-width: 90px;
  height: 42px;
  border: 0;
  border-radius: 7px;
  background: #4f46e5;
  color: #ffffff;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.search-button:hover {
  background: #4338ca;
}

.table-wrapper {
  overflow-x: auto;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
}

.project-table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}

.project-table thead {
  background: #f3f4f6;
}

.project-table th {
  height: 48px;
  padding: 0 16px;
  border-bottom: 1px solid #d1d5db;
  color: #374151;
  font-size: 13px;
  font-weight: 700;
  text-align: left;
}

.project-table td {
  height: 52px;
  padding: 0 16px;
  border-bottom: 1px solid #e5e7eb;
  color: #4b5563;
  font-size: 14px;
}

.project-table tbody tr:last-child td {
  border-bottom: 0;
}

.project-table tbody tr:hover {
  background: #f9fafb;
}

.col-no {
  width: 70px;
  text-align: center !important;
}

.col-date {
  width: 170px;
  text-align: center !important;
}

.project-name {
  color: #111827 !important;
  font-weight: 600;
}

.text-center {
  text-align: center;
}

.empty-row {
  height: 120px !important;
  text-align: center;
  color: #9ca3af !important;
}

.table-footer {
  display: flex;
  justify-content: space-between;
  margin-top: 16px;
  color: #6b7280;
  font-size: 13px;
}

.pagination {
  display: flex;
  align-items: center;
  gap: 6px;
}

.page-button {
  min-width: 34px;
  height: 34px;
  padding: 0 10px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  background: #ffffff;
  color: #374151;
  cursor: pointer;
}

.page-button:hover:not(:disabled) {
  background: #f3f4f6;
}

.page-button.active {
  border-color: #4f46e5;
  background: #4f46e5;
  color: #ffffff;
}

.page-button:disabled {
  color: #9ca3af;
  cursor: not-allowed;
  background: #f9fafb;
}

.page-size {
  height: 34px;
  padding: 0 10px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  background: #ffffff;
}
</style>