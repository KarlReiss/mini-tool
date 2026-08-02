/**
 * Created by KarlReiss on 2022-06-02.
 */
export class EventsConfigs {
  /**
   * cacheKeys 浏览器缓存
   */
  static cacheKeys = {
    InvitationCode: 'uni-lims.cacheKeys:InvitationCode',
    tabBarIndex: 'uni-lims.cacheKeys:currentTabBarIndex',
    tabBarQuery: 'uni-lims.cacheKeys:currentTabBarQuery',
    appConfig: 'uni-lims.cacheKeys:currentAppConfig',
    areaInfo: 'uni-lims.cacheKeys:currentAreaInfo',
    dicData: 'uni-lims.cacheKeys:currentDicData',
    userInfo: 'uni-lims.cacheKeys:currentUserInfo',
    positionInfo: 'uni-lims.cacheKeys:currentPosition',
    cityInfo: 'uni-lims.cacheKeys:currentCity',
  }

  /**
   * eventBus
   */
  static eventBus = {
    updateSelfInfo: 'uni-lims:update-selfInfo',
    refreshLoginedPage: 'uni-lims:refresh-loginedPage',
    logoutSuccess: 'uni-lims:logout-success',
    authenticated: 'uni-lims:sys-authenticated',
    socketConnectSuccess: 'uni-lims:socketConnectSuccess',
    socketMessage: 'uni-lims:socketMessage',
    imitateClickPlayAudio: 'uni-lims:imitate-clickPlayAudio',
    askMoreChat: 'uni-lims:ask-moreChat',
    needRefreshChatLog: 'uni-lims:needRefreshChatLog',
    sendWsInitCommand: 'uni-lims:sendWsInitCommand',
    showToastMessage: 'uni-lims.eventBus:showToastMessage',
    positionQuerySuccess: 'uni-lims.eventBus:positionQuerySuccess',
    refreshSign: 'uni-lims.eventBus:refreshSign',
    refreshList: 'uni-lims.eventBus:refreshList',
    refreshReserveList: 'uni-lims.eventBus:refreshReserveList',
    dicData: 'uni-lims.eventBus:dicData',
    cityInfo: 'uni-lims.eventBus:cityInfo',
  }

  /**
   * pinia 临时仓储库
   */
  static pinia = {
    app: 'uni-lims.pinia:app',
    share: 'uni-lims.pinia:share',
    theme: 'uni-lims.pinia:theme',
    token: 'uni-lims.pinia:token',
    user: 'uni-lims.pinia:user',
  }
}
