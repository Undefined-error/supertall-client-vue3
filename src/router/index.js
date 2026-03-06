import { createWebHistory, createRouter } from 'vue-router';

/* Layout */
import Layout from '@/layout'

/**
 * Note: 路由配置项
 *
 * hidden: true                     // 当设置 true 的时候该路由不会再侧边栏出现 如401，login等页面，或者如一些编辑页面/edit/1
 * alwaysShow: true                 // 当你一个路由下面的 children 声明的路由大于1个时，自动会变成嵌套的模式--如组件页面
 *                                  // 只有一个时，会将那个子路由当做根路由显示在侧边栏--如引导页面
 *                                  // 若你想不管路由下面的 children 声明的个数都显示你的根路由
 *                                  // 你可以设置 alwaysShow: true，这样它就会忽略之前定义的规则，一直显示根路由
 * redirect: noRedirect             // 当设置 noRedirect 的时候该路由在面包屑导航中不可被点击
 * name:'router-name'               // 设定路由的名字，一定要填写不然使用<keep-alive>时会出现各种问题
 * query: '{"id": 1, "name": "ry"}' // 访问路由的默认传递参数
 * roles: ['admin', 'common']       // 访问路由的角色权限
 * permissions: ['a:a:a', 'b:b:b']  // 访问路由的菜单权限
 * meta : {
    noCache: true                   // 如果设置为true，则不会被 <keep-alive> 缓存(默认 false)
    title: 'title'                  // 设置该路由在侧边栏和面包屑中展示的名字
    icon: 'svg-name'                // 设置该路由的图标，对应路径src/assets/icons/svg
    breadcrumb: false               // 如果设置为false，则不会在breadcrumb面包屑中显示
    activeMenu: '/system/user'      // 当路由设置了该属性，则会高亮相对应的侧边栏。
  }
 */

// 公共路由
export const constantRoutes = [
  {
    path: '/envs',
    component: () => import('@/components/echarts/Envs.vue'),
    hidden: true, // 修改为 true 隐藏路由
    meta: {
      title: '绿色数据',
      anonymous: true  // 添加匿名访问标识
    }
  },
  {
    path: '/hotcol',
    component: () => import('@/components/echarts/Hotcol.vue'),
    hidden: true, // 修改为 true 隐藏路由
    meta: {
      title: '绿色数据',
      anonymous: true  // 添加匿名访问标识
    }
  },
  {
    path: '/overcore',
    component: () => import('@/components/echarts/Overcore.vue'),
    hidden: true, // 修改为 true 隐藏路由
    meta: {
      title: '绿色数据',
      anonymous: true  // 添加匿名访问标识
    }
  },
  {
    path: '/status',
    component: () => import('@/components/echarts/Status.vue'),
    hidden: true, // 修改为 true 隐藏路由
    meta: {
      title: '绿色数据',
      anonymous: true  // 添加匿名访问标识
    }
  },
  // {
  //   path: '/statusrow',
  //   component: () => import('@/components/echarts/StatusRow.vue'),
  //   hidden: true, // 修改为 true 隐藏路由
  //   meta: {
  //     title: '绿色数据',
  //     anonymous: true  // 添加匿名访问标识
  //   }
  // },
  {
    path: '/lefts',
    component: () => import('@/components/echarts/LeftEcharts.vue'),
    hidden: true, // 修改为 true 隐藏路由
    meta: {
      title: '绿色数据',
      anonymous: true  // 添加匿名访问标识
    }
  },
  {
    path: '/inSAR',
    component: () => import('@/components/echarts/InSAR.vue'),
    hidden: true, // 修改为 true 隐藏路由
    meta: {
      title: '星载数据',
      anonymous: true  // 添加匿名访问标识
    }
  },
  // 在公共路由配置中找到以下路由项
  {
    path: '/channel',
    component: () => import('@/components/echarts/channelV2.vue'),
    hidden: true, // 修改为 true 隐藏路由
    meta: {
      title: '通道数据',
      anonymous: true  // 添加匿名访问标识
    }
  },
  {
    path: '/curtainWall',
    component: () => import('@/components/echarts/curtainWall.vue'),
    hidden: true, // 修改为 true 隐藏路由
    meta: {
      title: '数据',
      anonymous: true  // 添加匿名访问标识
    }
  },
  {
    path: '/frequencySafety',
    component: () => import('@/components/echarts/frequencySafety.vue'),
    hidden: true, // 修改为 true 隐藏路由
    meta: {
      title: '数据',
      anonymous: true  // 添加匿名访问标识
    }
  },
  {
    path: '/tiltSafety',
    component: () => import('@/components/echarts/tiltSafety.vue'),
    hidden: true, // 修改为 true 隐藏路由
    meta: {
      title: '数据',
      anonymous: true  // 添加匿名访问标识
    }
  },
  {
    path: '/oscillatingCurve',
    component: () => import('@/components/echarts/oscillatingCurve.vue'),
    hidden: true, // 修改为 true 隐藏路由
    meta: {
      title: '数据',
      anonymous: true  // 添加匿名访问标识
    }
  },
  {
    path: '/inclinometer',
    component: () => import('@/components/echarts/inclinometer.vue'),
    hidden: true, // 修改为 true 隐藏路由
    meta: {
      title: '数据',
      anonymous: true,  // 匿名访问标识
    }
  },
  {
    path: '/windCombined',
    component: () => import('@/components/echarts/windCombined.vue'),
    hidden: true, // 修改为 true 隐藏路由
    meta: {
      title: '风速风向',
      anonymous: true,  // 匿名访问标识
    }
  },
  {
    path: '/hydrostatic',
    component: () => import('@/components/echarts/hydrostatic.vue'),
    hidden: true, // 修改为 true 隐藏路由
    meta: {
      title: '静力',
      anonymous: true,  // 匿名访问标识
    }
  },
  {
    path: '/energyChart',
    component: () => import('@/components/echarts/energyChart.vue'),
    hidden: true, // 修改为 true 隐藏路由
    meta: {
      title: '能效达成率',
      anonymous: true,  // 匿名访问标识
    }
  },
  {
    path: '/pdfChart',
    component: () => import('@/components/echarts/pdfChart.vue'),
    hidden: true, // 修改为 true 隐藏路由
    meta: {
      title: '预览pdf',
      anonymous: true,  // 匿名访问标识
    }
  },
  {
    path: '/stressomete',
    component: () => import('@/components/echarts/stressomete.vue'),
    hidden: true, // 修改为 true 隐藏路由
    meta: {
      title: '应力器',
      anonymous: true,  // 匿名访问标识
    }
  },
  {
    path: '/buildingConditions',
    component: () => import('@/components/echarts/buildingConditions.vue'),
    hidden: true, // 修改为 true 隐藏路由
    meta: {
      title: '应力器',
      anonymous: true,  // 匿名访问标识
    }
  },
  {
    path: '/electricity',
    component: () => import('@/components/echarts/knowledGegraph.vue'),
    hidden: true, // 修改为 true 隐藏路由
    meta: {
      title: '知识图谱',
      anonymous: true,  // 匿名访问标识
    }
  },
  {
    path: '/vibrationChart',
    component: () => import('@/components/echarts/VibrationChart.vue'),
    hidden: true, // 修改为 true 隐藏路由
    meta: {
      title: '振动图表',
      anonymous: true,  // 匿名访问标识
    }
  },
  {
    path: '/displacementChart',
    component: () => import('@/components/echarts/DisplacementChart.vue'),
    hidden: true, // 修改为 true 隐藏路由
    meta: {
      title: '位移',
      anonymous: true,  // 匿名访问标识
    }
  },
  {
    path: '/bearingChart',
    component: () => import('@/components/echarts/BearingChart.vue'),
    hidden: true, // 修改为 true 隐藏路由
    meta: {
      title: '承载力',
      anonymous: true,  // 匿名访问标识
    }
  },
  {
    path: '/vibrationPeriodChart',
    component: () => import('@/components/echarts/VibrationPeriodChart.vue'),
    hidden: true, // 修改为 true 隐藏路由
    meta: {
      title: '振动周期',
      anonymous: true,  // 匿名访问标识
    }
  },
  {
    path: '/vibratingZigzagChart',
    component: () => import('@/components/echarts/VibratingZigzagChart.vue'),
    hidden: true, // 修改为 true 隐藏路由
    meta: {
      title: '振动折线',
      anonymous: true,  // 匿名访问标识
    }
  },
  {
    path: '/evaluationChart',
    component: () => import('@/components/echarts/EvaluationChart.vue'),
    hidden: true, // 修改为 true 隐藏路由
    meta: {
      title: '评价指标',
      anonymous: true,  // 匿名访问标识
    }
  },
  {
    path: '/customLegend',
    component: () => import('@/components/CustomLegend/index.vue'),
    hidden: true, // 修改为 true 隐藏路由
    meta: {
      title: '自定义图例',
      anonymous: true,  // 匿名访问标识
    }
  },
  {
    path: '/precisionmodel',
    component: () => import('@/components/PrecisionModel/index.vue'),
    hidden: true, // 修改为 true 隐藏路由
    meta: {
      title: '精度模型',
      anonymous: true,  // 匿名访问标识
    }
  },
  {
    path: '/redirect',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '/redirect/:path(.*)',
        component: () => import('@/views/redirect/index.vue')
      }
    ]
  },
  {
    path: '/login',
    component: () => import('@/views/login'),
    hidden: true
  },
  {
    path: '/register',
    component: () => import('@/views/register'),
    hidden: true
  },

  {
    path: "/:pathMatch(.*)*",
    component: () => import('@/views/error/404'),
    hidden: true
  },
  {
    path: '/401',
    component: () => import('@/views/error/401'),
    hidden: true
  },
  {
    path: '',
    component: Layout,
    redirect: '/index',
    children: [
      {
        path: '/index',
        component: () => import('@/views/index'),
        name: 'Index',
        meta: { title: '首页', icon: 'dashboard', affix: true }
      }
    ]
  },
  {
    path: '/user',
    component: Layout,
    hidden: true,
    redirect: 'noredirect',
    children: [
      {
        path: 'profile',
        component: () => import('@/views/system/user/profile/index'),
        name: 'Profile',
        meta: { title: '个人中心', icon: 'user' }
      }
    ]
  }
]

// 动态路由，基于用户权限动态去加载
export const dynamicRoutes = [
  {
    path: '/system/user-auth',
    component: Layout,
    hidden: true,
    permissions: ['system:user:edit'],
    children: [
      {
        path: 'role/:userId(\\d+)',
        component: () => import('@/views/system/user/authRole'),
        name: 'AuthRole',
        meta: { title: '分配角色', activeMenu: '/system/user' }
      }
    ]
  },
  {
    path: '/system/role-auth',
    component: Layout,
    hidden: true,
    permissions: ['system:role:edit'],
    children: [
      {
        path: 'user/:roleId(\\d+)',
        component: () => import('@/views/system/role/authUser'),
        name: 'AuthUser',
        meta: { title: '分配用户', activeMenu: '/system/role' }
      }
    ]
  },
  {
    path: '/system/dict-data',
    component: Layout,
    hidden: true,
    permissions: ['system:dict:list'],
    children: [
      {
        path: 'index/:dictId(\\d+)',
        component: () => import('@/views/system/dict/data'),
        name: 'Data',
        meta: { title: '字典数据', activeMenu: '/system/dict' }
      }
    ]
  },
  {
    path: '/monitor/job-log',
    component: Layout,
    hidden: true,
    permissions: ['monitor:job:list'],
    children: [
      {
        path: 'index/:jobId(\\d+)',
        component: () => import('@/views/monitor/job/log'),
        name: 'JobLog',
        meta: { title: '调度日志', activeMenu: '/monitor/job' }
      }
    ]
  },
  {
    path: '/tool/gen-edit',
    component: Layout,
    hidden: true,
    permissions: ['tool:gen:edit'],
    children: [
      {
        path: 'index/:tableId(\\d+)',
        component: () => import('@/views/tool/gen/editTable'),
        name: 'GenEdit',
        meta: { title: '修改生成配置', activeMenu: '/tool/gen' }
      }
    ]
  },
  {
    path: '/device/list',
    component: Layout,
    hidden: true,
    permissions: ['device:hydrostatic:get'],
    children: [
      {
        path: 'project',
        component: () => import("@/views/project/deviceList/deviceListByProject.jsx"),
        name: "DeviceList",
        meta: {
          title: "项目设备", activeMenu: '/device/list/project'
        }
      },
      {
        path: 'hydrostaticWaring',
        component: () => import("@/views/project/deviceList/hydrostaticWaring.jsx"),
        name: "HydrostaticWaring",
        meta: {
          title: "静力水准仪监测设备预警", activeMenu: '/device/list/hydrostaticWaring'
        }
      },
      {
        path: 'inclinatorWaring',
        component: () => import("@/views/project/deviceList/inclinatorWaring.jsx"),
        name: "inclinatorWaring",
        meta: {
          title: "倾角仪监测设备预警", activeMenu: '/device/list/inclinatorWaring'
        }
      },
      {
        path: 'stressometerWaring',
        component: () => import("@/views/project/deviceList/stressometerWaring.jsx"),
        name: "stressometerWaring",
        meta: {
          title: "应力器监测设备预警", activeMenu: '/device/list/stressometerWaring'
        }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes: constantRoutes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    } else {
      return { top: 0 }
    }
  },
});

export default router;
