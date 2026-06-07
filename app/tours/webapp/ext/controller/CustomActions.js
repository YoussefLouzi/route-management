sap.ui.define([
    "sap/ui/core/routing/History"
], function (History) {
    "use strict";

    return {
        onRetour: function () {
            const oHistory = History.getInstance();
            const sPreviousHash = oHistory.getPreviousHash();

            if (sPreviousHash !== undefined) {
                window.history.go(-1);
                return;
            }

            const oAppComponent = this.getAppComponent
                ? this.getAppComponent()
                : sap.ui.core.Component.getOwnerComponentFor(this.getView());

            const oRouter = oAppComponent.getRouter();

            oRouter.navTo("ToursList", {}, true);
        }
    };
});