<script lang="ts" setup>
import { limsAppHazardousReceiveListUsingGet, limsAppHazardousRecordListUsingGet } from '@/app/service'
import { reactive, ref } from 'vue'

defineOptions({
  name: 'Chemical',
})

definePage({
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '危化品',
  },
})

const receiveStatusMap = {
  '0': '待审批',
  '1': '待入库',
  '2': '部分入库',
  '3': '已入库',
  0: '待审批',
  1: '待入库',
  2: '部分入库',
  3: '已入库',
}
const recordStatusMap = {
  '1': '待申请',
  '2': '审批中',
  '3': '审批通过',
  '4': '撤回',
  '5': '驳回',
  '6': '部分领取',
  '7': '已领取',
  1: '待申请',
  2: '审批中',
  3: '审批通过',
  4: '撤回',
  5: '驳回',
  6: '部分领取',
  7: '已领取',
}

interface TabItem {
  name: string
  value: string
}

const { zPagingRef, dataList, onBack, navTo, onCusScan, onNotify } = useZPaging()

const firstLoaded = ref(false)
const totalCount = ref(0)
const searchKeyword = ref('')
const activeTab = ref(0)
const activeTabObj = ref<TabItem>({ name: '入库', value: 'inbound' })

const tabList: TabItem[] = [
  { name: '入库', value: 'inbound' },
  { name: '出库', value: 'outbound' },
]

const api = ref<any>(limsAppHazardousReceiveListUsingGet)

// eslint-disable-next-line style/max-statements-per-line
const queryParams = reactive({ pageNo: 1, pageSize: 10, filter: '' })

function queryList(pageNo: number, pageSize: number) {
  queryParams.pageNo = pageNo
  queryParams.pageSize = pageSize
  queryParams.filter = searchKeyword.value?.trim()

  api.value({ params: queryParams }).then((res: any) => {
    zPagingRef.value?.complete(res?.data?.records || res?.rows || [])
    totalCount.value = res?.data?.total || res?.total || res?.data?.records.length
  // eslint-disable-next-line style/max-statements-per-line
  }).catch(() => { zPagingRef.value?.complete(false) }).finally(() => { firstLoaded.value = true; uni.hideLoading() })
}

function onTabClick({ index, name }) {
  zPagingRef.value?.complete([]);
  activeTabObj.value = tabList[index];
  console.log('activeTabObj.value::', activeTabObj.value)
  api.value = (index === 0 ? limsAppHazardousReceiveListUsingGet : limsAppHazardousRecordListUsingGet)
  setTimeout(() => zPagingRef.value?.refresh(), 100)
}
// eslint-disable-next-line style/max-statements-per-line
function onSearch() { setTimeout(() => zPagingRef.value?.refresh(), 250) }
// eslint-disable-next-line style/max-statements-per-line
function onInbound(item: any) { navTo(`/pages-sub/tab2/chemical/chemical-inbound/chemical-inbound?id=${item.id}&item=${encodeURIComponent(JSON.stringify(item))}`) }
// eslint-disable-next-line style/max-statements-per-line
function onOutbound(item: any) { navTo(`/pages-sub/tab2/chemical/chemical-outbound/chemical-outbound?id=${item.id}&item=${encodeURIComponent(JSON.stringify(item))}`) }
// eslint-disable-next-line style/max-statements-per-line
function onDetail(item: any) { if (activeTabObj.value.value == 'inbound') { navTo(`/pages-sub/tab2/chemical/chemical-detail/chemical-detail?id=${item.id}&item=${encodeURIComponent(JSON.stringify(item))}${item?.batchNumber ? `&code=${item?.batchNumber}` : ''}`) } }
// eslint-disable-next-line style/max-statements-per-line
function onScanInbound() { onCusScan(code => navTo(`/pages-sub/tab2/chemical/chemical-inbound/chemical-inbound?code=${encodeURIComponent(code)}`)) }
// eslint-disable-next-line style/max-statements-per-line
function onScanOutbound() { onCusScan(code => navTo(`/pages-sub/tab2/reagent/chemical-outbound/chemical-outbound?code=${encodeURIComponent(code)}`)) }
// eslint-disable-next-line style/max-statements-per-line
function init() { setTimeout(() => zPagingRef.value?.refresh(), 250) };
// eslint-disable-next-line style/max-statements-per-line
if (typeof onShow == 'function') { onShow(() => { init() }) } else { init() }

// eslint-disable-next-line eqeqeq
const isOutbound = computed(()=>(import.meta.env.VITE_APP_isOutbound == 'true'))
</script>

<template>
  <z-paging
    ref="zPagingRef" v-model="dataList" paging-class="bg-[#F7F8FA]" :fixed="true" :auto="false" :auto-show-back-to-top="true"
    :enable-back-to-top="true" :show-refresher-when-reload="true" :auto-scroll-to-top-when-reload="false" safe-area-inset-bottom
    empty-view-text="暂无危化品数据" :loading-more-no-more-text="`已加载完，共${totalCount}条记录`" @query="queryList"
  >
    <template #top>
      <view class="bg-transparent">
        <wd-navbar safe-area-inset-top title="危化品" custom-class="bg-transparent" left-arrow @click-left="onBack" />
        <wd-tabs v-if="isOutbound" v-model="activeTab" @change="onTabClick">
          <wd-tab v-for="item in tabList" :key="item.value" :title="item.name" :value="item.value" />
        </wd-tabs>
        <view class="flex items-center">
          <wd-search
            v-model="searchKeyword" placeholder="搜索采购单/物料名称" placeholder-left clearable hide-cancel
            variant="light" custom-class="flex-1 px-0" @clear="onSearch" @search="onSearch"
          />
        </view>
      </view>
    </template>
    <view v-if="!firstLoaded" class="px-4 pt-4">
      <wd-skeleton :row-col="[2, 1, 2, 1, 2, 1, 2, 1, 2, 1]" loading animation="gradient" theme="paragraph" />
    </view>
    <view v-else class="px-4 pt-4">
      <project-chemical-item
        v-for="item in dataList" :key="item.id" :type="activeTabObj.value"
        :item="item" @detail="onDetail" @inbound="onInbound" @outbound="onOutbound"
      />
    </view>
    <template #bottom>
      <view v-if="activeTabObj.value === 'inbound'" class="border-t border-[#eee] bg-white px-4 py-3">
        <wd-button type="primary" icon="scan" round block @click="onScanInbound">
          扫码入库
        </wd-button>
        <!-- <wd-button v-if="activeTabObj.value === 'outbound'" type="primary" icon="scan" round block @click="onScanOutbound">
          扫码出库
        </wd-button> -->
      </view>
    </template>
  </z-paging>
</template>
