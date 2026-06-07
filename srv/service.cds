using { sepur as db } from '../db/schema';


/* ===================================================== */
/* SERVICE 1 - SEPUR SERVICE                             */
/* Fiori Elements CRUD / Planner                         */
/* ===================================================== */

service SepurService {

    /* ===================================================== */
    /* MASTER DATA                                           */
    /* ===================================================== */

    entity Users as projection on db.Users;

    entity Clients as projection on db.Clients;

    entity Materials as projection on db.Materials;

    entity Categories as projection on db.Categories;

    entity Vehicles as projection on db.Vehicles;

    entity Drivers as projection on db.Drivers;

    entity CollectionPoints as projection on db.CollectionPoints;


    /* ===================================================== */
    /* RESOURCES                                             */
    /* ===================================================== */

    @cds.redirection.target: true
    entity HumanResources as projection on db.HumanResources;

    @cds.redirection.target: true
    entity MaterialResources as projection on db.MaterialResources;


    /* ===================================================== */
    /* TOURS                                                 */
    /* ===================================================== */

    @cds.redirection.target: true
    @odata.draft.enabled
    @Capabilities.InsertRestrictions.Insertable: true
    @Capabilities.UpdateRestrictions.Updatable: true
    @Capabilities.DeleteRestrictions.Deletable: true
    entity Tours as projection on db.Tours {
        *,
        client.name                    as clientName           : String,
        material.description           as materialDescription  : String,
        assignedHumanResource.fullName as humanResourceName    : String,
        assignedMaterialResource.name  as materialResourceName : String,

        virtual statusCriticality      : Integer,
        virtual canEdit                : Boolean,
        virtual canDelete              : Boolean,
        virtual canValidate            : Boolean,
        virtual canCancel              : Boolean
    }
    actions {
        action validate() returns Tours;
        action cancel(reason : String) returns Tours;
    };


    /* ===================================================== */
    /* ROADMAPS                                              */
    /* ===================================================== */

    @cds.redirection.target: true
    entity RoadMaps as projection on db.RoadMaps {
        *,
        client.name as clientName : String,

        virtual statusCriticality : Integer,
        virtual canValidate       : Boolean,
        virtual canCancel         : Boolean
    }
    actions {
        action validateRoadMap() returns RoadMaps;
        action cancelRoadMap(reason : String) returns RoadMaps;
    };


    /* ===================================================== */
    /* HISTORY & ASSIGNMENTS                                 */
    /* ===================================================== */

    entity DecisionHistories as projection on db.DecisionHistories;

    entity RoadMapTourAssignments as projection on db.RoadMapTourAssignments;


    /* ===================================================== */
    /* ANALYTICS                                             */
    /* ===================================================== */

    @readonly
    @cds.redirection.target: false
    entity TourStatusAnalytics as projection on db.TourStatusAnalytics;

    @readonly
    @cds.redirection.target: false
    entity RoadmapStatusAnalytics as projection on db.RoadmapStatusAnalytics;


    /* ===================================================== */
    /* VALUE HELPS / FILTERED LISTS                          */
    /* ===================================================== */

    @readonly
    @cds.redirection.target: false
    entity AvailableHumanResources as projection on db.HumanResources {
        key ID,
        employeeCode,
        fullName,
        category,
        category.name as categoryName,
        status
    } where status = 'AVAILABLE';


    @readonly
    @cds.redirection.target: false
    entity AvailableMaterialResources as projection on db.MaterialResources {
        key ID,
        equipmentCode,
        name,
        category,
        category.name as categoryName,
        status
    } where status = 'AVAILABLE';


    @readonly
    @cds.redirection.target: false
    entity AvailableVehicles as projection on db.Vehicles {
        key ID,
        registrationNumber,
        type,
        capacity,
        status,
        available
    } where available = true;


    @readonly
    @cds.redirection.target: false
    entity AvailableDrivers as projection on db.Drivers {
        key ID,
        firstName,
        lastName,
        phone,
        available
    } where available = true;

}



/* ===================================================== */
/* SERVICE 2 - ROUTE MANAGEMENT SERVICE                  */
/* Login / Dashboard / Supervisor validation             */
/* ===================================================== */

service RouteManagementService {

    /* ===================================================== */
    /* MASTER DATA                                           */
    /* ===================================================== */

    entity Users as projection on db.Users;

    entity Clients as projection on db.Clients;

    entity Materials as projection on db.Materials;

    entity Categories as projection on db.Categories;

    entity Vehicles as projection on db.Vehicles;

    entity Drivers as projection on db.Drivers;

    entity CollectionPoints as projection on db.CollectionPoints;

    entity HumanResources as projection on db.HumanResources;

    entity MaterialResources as projection on db.MaterialResources;


    /* ===================================================== */
    /* TOURS                                                 */
    /* ===================================================== */

    @cds.redirection.target: true
    entity Tours as projection on db.Tours {
        *,
        client.name                    as clientName           : String,
        material.description           as materialDescription  : String,
        assignedHumanResource.fullName as humanResourceName    : String,
        assignedMaterialResource.name  as materialResourceName : String,

        virtual statusCriticality      : Integer,
        virtual canValidate            : Boolean,
        virtual canCancel              : Boolean
    }
    actions {
        action validate() returns Tours;
        action cancel(reason : String) returns Tours;
    };


    /* ===================================================== */
    /* ROADMAPS                                              */
    /* ===================================================== */

    @cds.redirection.target: true
    entity RoadMaps as projection on db.RoadMaps {
        *,
        client.name as clientName : String,

        virtual statusCriticality : Integer,
        virtual canValidate       : Boolean,
        virtual canCancel         : Boolean
    }
    actions {
        action validateRoadMap() returns RoadMaps;
        action cancelRoadMap(reason : String) returns RoadMaps;
    };


    /* ===================================================== */
    /* HISTORY & ASSIGNMENTS                                 */
    /* ===================================================== */

    entity DecisionHistories as projection on db.DecisionHistories;

    entity RoadMapTourAssignments as projection on db.RoadMapTourAssignments;


    /* ===================================================== */
    /* ANALYTICS ENTITIES FOR DASHBOARD                      */
    /* ===================================================== */

    @readonly
    @cds.redirection.target: false
    @Aggregation.ApplySupported: {
        Transformations: [
            'aggregate',
            'groupby',
            'filter',
            'search'
        ],
        GroupableProperties: [
            status
        ],
        AggregatableProperties: [
            {
                Property: total
            }
        ]
    }
    entity TourStatusAnalytics as projection on db.TourStatusAnalytics;


    @readonly
    @cds.redirection.target: false
    @Aggregation.ApplySupported: {
        Transformations: [
            'aggregate',
            'groupby',
            'filter',
            'search'
        ],
        GroupableProperties: [
            status
        ],
        AggregatableProperties: [
            {
                Property: total
            }
        ]
    }
    entity RoadmapStatusAnalytics as projection on db.RoadmapStatusAnalytics;


    /* ===================================================== */
    /* TYPES                                                 */
    /* ===================================================== */

    type LoginResult {
        ID       : UUID;
        username : String;
        fullName : String;
        role     : String;
        active   : Boolean;
    }

    type PlannerStats {
        totalTours     : Integer;
        createdTours   : Integer;
        validatedTours : Integer;
        assignedTours  : Integer;
        completedTours : Integer;
        cancelledTours : Integer;
        totalRoadMaps  : Integer;
    }

    type SupervisorStats {
        totalTours        : Integer;
        pendingValidation : Integer;
        validatedTours    : Integer;
        cancelledTours    : Integer;
        completedTours    : Integer;
        totalRoadMaps     : Integer;
    }

    type TourDetails {
        tourID               : UUID;
        tourNumber           : String;
        collectionDate       : Date;
        status               : String;
        remarks              : String;
        clientName           : String;
        materialDescription  : String;
        quantity             : Decimal(15,3);
        unitOfMeasure        : String;
        humanResourceName    : String;
        materialResourceName : String;
        decisionsCount       : Integer;
    }


    /* ===================================================== */
    /* ACTIONS & FUNCTIONS                                   */
    /* ===================================================== */

    action login(
        username : String,
        password : String
    ) returns LoginResult;


    action submitTour(
        tourID : UUID
    ) returns Tours;


    action validateTour(
        tourID       : UUID,
        supervisorID : UUID
    ) returns Tours;


    action cancelTour(
        tourID       : UUID,
        supervisorID : UUID,
        reason       : String
    ) returns Tours;


    action createRoadMapFromTour(
        tourID : UUID
    ) returns RoadMaps;


    function getPlannerStats(
        userID : UUID
    ) returns PlannerStats;


    function getSupervisorStats()
        returns SupervisorStats;


    function getPendingTours()
        returns many Tours;


    function getTourDetails(
        tourID : UUID
    ) returns TourDetails;

}