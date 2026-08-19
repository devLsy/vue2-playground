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
        <div class="header-buttons">
          <button
            type="button"
            class="delete-button"
            :disabled="selectedProjectIds.length === 0"
            @click="handleDeleteProjects"
          >
            선택삭제
          </button>

          <button
            type="button"
            class="create-button"
            @click="openCreateModal"
          >
            {{ modalButtonText }}
          </button>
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
              <th class="col-check">
                <input
                  type="checkbox"
                  class="project-checkbox"
                  :checked="isAllSelected"
                  @change="toggleAll"
                />
              </th>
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
                <input
                  v-model="selectedProjectIds"
                  class="project-checkbox"
                  type="checkbox"
                  :value="project.id"
                />
              </td>
              <td class="text-center">
                {{ index + 1 }}
              </td>
              <td class="project-name"
                  @click="openUpdateModal(project.id)"
              >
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
                colspan="6"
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

      <!-- 등록 모달 -->
      <div
        v-if="showCreateModal"
        class="modal-overlay"
        @click.self="closeCreateModal"
      >
        <div class="modal">
          <h2>{{ modalTitle }}</h2>

          <div class="modal-form">
            <label>프로젝트명</label>
            <input
              v-model="newProject.name"
              type="text"
              placeholder="프로젝트명을 입력하세요."
            />

            <label>설명</label>
            <textarea
              v-model="newProject.description"
              placeholder="설명을 입력하세요."
            ></textarea>
          </div>

          <div class="modal-actions">
            <button
              type="button"
              @click="closeCreateModal"
            >
              취소
            </button>

            <button
              type="button"
              @click="handleCreateProject"
            >
              등록
            </button>
          </div>
        </div>
      </div>

    </div>
  </div>
</template>

<script>
import { getProjects, createProject, deleteProjects, updateProject, getProject } from './api/projectApi'

export default {
  name: 'ProjectView',

  data() {
    return {
      keyword: '',
      projects: [],
      modalMode: 'create',

      selectedProjectIds: [],

      showCreateModal: false,

      newProject: {
        name: '',
        description: ''
      },

      paging: {
        page: 1,
        size: 10,
        totalElements: 0,
        totalPages: 0
      }
    }
  },

  computed: {
    isAllSelected() {
      return (
        this.projects.length > 0 &&
        this.selectedProjectIds.length === this.projects.length
      )
    },
    modalTitle() {
      return this.modalMode === 'create'
        ? '프로젝트 등록'
        : '프로젝트 수정'
    },

    modalButtonText() {
      return this.modalMode === 'create'
        ? '등록'
        : '수정'
    }    
  },  

  created() {
    this.getProjects()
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
      })

      this.projects = response.data.content

      this.paging.page = response.data.page
      this.paging.size = response.data.size
      this.paging.totalElements = response.data.totalElements
      this.paging.totalPages = response.data.totalPages
    },

    openCreateModal() {
      this.modalMode = 'create'
      this.selectedProjectId = null
      this.newProject = {
        name: '',
        description: ''
      }
      this.showCreateModal = true
    },

    async openUpdateModal(projectId) {
      try {
        this.modalMode = 'update'
        this.selectedProjectId = projectId

        const response = await getProject(projectId)

        this.newProject = {
          name: response.data.name,
          description: response.data.description
        }

        this.showCreateModal = true
      } catch (error) { 
        console.error('상세조회 실패:', error)
        alert('프로젝트 조회 중 오류가 발생했습니다.')
      }
    },

    closeCreateModal() {
      this.showCreateModal = false

      this.newProject = {
        name: '',
        description: ''
      }
    },

    async handleCreateProject() {
      if (!this.newProject.name.trim()) {
        alert('프로젝트명을 입력하세요.')
        return
      }

      const data = {
        projectName: this.newProject.name,
        description: this.newProject.description
      }

      const isCreate = this.modalMode === 'create'

      try {
        if (!confirm(isCreate ? '등록하시겠습니까?' : '수정하시겠습니까?')) return

        let response

        if (isCreate) {
          response = await createProject(data)
        } else {
          response = await updateProject(this.selectedProjectId, data)
        }

        if (response.data) {
          alert(
            isCreate
              ? '정상적으로 등록되었습니다.'
              : '정상적으로 수정되었습니다.'
          )

          this.closeCreateModal()

          if (isCreate) this.paging.page = 1
          await this.getProjects()
        } else {
          alert(
            isCreate
              ? '등록 처리 결과를 확인할 수 없습니다.'
              : '수정 처리 결과를 확인할 수 없습니다.'
          )
        }

      } catch (error) {
        console.error(
          isCreate ? '등록 실패:' : '수정 실패:',
          error
        )
      }
    },

    async handleDeleteProjects() {
      if (this.selectedProjectIds.length === 0) {
        alert('삭제할 프로젝트를 선택하세요.')
        return
      }

      if (!confirm(`선택한 ${this.selectedProjectIds.length}건을 삭제하시겠습니까?`)) return

      try {
        await deleteProjects(this.selectedProjectIds)

        alert('정상적으로 삭제되었습니다.')

        this.selectedProjectIds = []

        this.paging.page = 1
        await this.getProjects()
      } catch (error) {
        console.error('삭제 실패:', error)
        alert('삭제 중 오류가 발생했습니다.')
      }
    },    

    changePage(page) {
      if (page < 1 || page > this.paging.totalPages) {
        return
      }

      this.paging.page = page
      this.getProjects()
    },

    changeSize() {
      this.paging.page = 1
      this.getProjects()
    },

    toggleAll(event) {
      if (event.target.checked) {
        this.selectedProjectIds = this.projects.map(project => project.id)
      } else {
        this.selectedProjectIds = []
      }
    },
  }
}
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
  border: 1px solid #d1d5db;
  border-radius: 7px;
  background: #ffffff;
  color: #374151;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.search-button:hover {
  background: #f3f4f6;
  border-color: #9ca3af;
}

.search-button:active {
  background: #e5e7eb;
}

.create-button {
  padding: 10px 20px;
  border: none;
  border-radius: 6px;

  background-color: #2563eb;
  color: #ffffff;

  font-size: 14px;
  font-weight: 600;

  cursor: pointer;
  transition: background-color 0.2s;
}

.create-button:hover {
  background-color: #1d4ed8;
}

.create-button:active {
  background-color: #1e40af;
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

/* 모달 배경 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;

  display: flex;
  justify-content: center;
  align-items: center;

  background: rgba(0, 0, 0, 0.45);
  z-index: 1000;
}

/* 모달 본체 */
.modal {
  width: 480px;
  padding: 24px;

  background: #ffffff;
  border-radius: 10px;

  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
}

.modal h2 {
  margin: 0 0 24px;
  font-size: 20px;
}

/* 입력 영역 */
.modal-form {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.modal-form label {
  margin-top: 8px;
  font-size: 14px;
  font-weight: 600;
}

.modal-form input,
.modal-form textarea {
  width: 100%;
  padding: 10px 12px;

  border: 1px solid #d1d5db;
  border-radius: 6px;

  font-size: 14px;
  box-sizing: border-box;
}

.modal-form textarea {
  height: 100px;
  resize: vertical;
}

/* 하단 버튼 */
.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;

  margin-top: 24px;
}

.modal-actions button {
  padding: 9px 18px;

  border: 1px solid #d1d5db;
  border-radius: 6px;

  background: #ffffff;
  cursor: pointer;
}

.modal-actions button:last-child {
  border-color: #2563eb;
  background: #2563eb;
  color: #ffffff;
}

.modal-actions button:last-child:hover {
  background: #1d4ed8;
}


.header-buttons {
  display: flex;
  gap: 8px;
}

.col-check {
  width: 45px;
  text-align: center !important;
}

.delete-button {
  padding: 10px 20px;
  border: 1px solid #dc2626;
  border-radius: 6px;
  background: #ffffff;
  color: #dc2626;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.delete-button:hover:not(:disabled) {
  background: #fef2f2;
}

.delete-button:disabled {
  border-color: #d1d5db;
  color: #9ca3af;
  cursor: not-allowed;
}

.project-checkbox {
  width: 18px;
  height: 18px;

  cursor: pointer;

  accent-color: #4f46e5;
}

.project-name {
  color: #2563eb !important;
  font-weight: 600;
  cursor: pointer;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.project-name:hover {
  color: #1d4ed8 !important;
  background-color: #eff6ff;
}
</style>