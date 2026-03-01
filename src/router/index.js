import {createRouter,createWebHashHistory} from 'vue-router';

const routes = [
    {
        path: '/',
        name: 'main',
        component: ()=>import('@/views/Main.vue'),
        redirect: '/home',
        children:[
            {
                path: 'home',     // 相对于父路径，实际是 '/home'
                name: 'home',
                meta: { title: '首页' },
                component: () => import('@/views/Home.vue')
            },
            {
                path: 'detection',     // 相对于父路径，实际是 '/home'
                name: 'detection',
                meta: { title: '目标检测' },
                component: () => import('@/views/Detection.vue')
            },

        ]
    },
    {
        path: '/404',
        name: '404',
        component:{template: '<div style="text-align:center; margin-top:100px;"><h1>404 - 页面未找到</h1></div>'}
    },
];

const router=createRouter(
    {
        history:createWebHashHistory(),
        routes,
    }
);
export default router;