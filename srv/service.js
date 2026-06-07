const cds = require('@sap/cds');

const registerToursHandler = require('./handlers/tours-handler');
// const registerClientsHandler = require('./handlers/clients-handler');
// const registerMaterialsHandler = require('./handlers/materials-handler');
// const registerResourcesHandler = require('./handlers/resources-handler');
// const registerRoadMapsHandler = require('./handlers/roadmaps-handler');
// const registerAnalyticsHandler = require('./handlers/analytics-handler');
// const loginHandler = require('./handlers/route-management-service');
module.exports = cds.service.impl(async function () {
    registerToursHandler(this);
    // registerClientsHandler(this);
    // registerMaterialsHandler(this);
    // registerResourcesHandler(this);
    // registerRoadMapsHandler(this);
    // registerAnalyticsHandler(this);
    // loginHandler(this);

});