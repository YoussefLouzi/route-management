using {
    cuid,
    managed
} from '@sap/cds/common';

namespace sepur;


/* ===================================================== */
/* USERS & AUTH (dev local — XSUAA plus tard)            */
/* ===================================================== */

entity Users : cuid {
    username : String(100)  @mandatory;
    password : String(100)  @mandatory;
    fullName : String(200);
    role     : String(30);   // PLANIFICATEUR | SUPERVISEUR
    active   : Boolean default true;
}


/* ===================================================== */
/* ENUMS */
/* ===================================================== */

type CategoryType : String enum {
    HUMAN;
    MATERIAL;
}

type AvailabilityStatus : String enum {
    AVAILABLE;
    RESERVED;
    UNAVAILABLE;
}

type TourStatus : String enum {
    CREATED;
    VALIDATED;
    ASSIGNED;
    COMPLETED;
    CANCELLED;
}       

type RoadMapStatus : String enum {
    CREATED;
    VALIDATED;
    COMPLETED;
    CANCELLED;
}

type IntegrationStatus : String enum {
    PENDING;
    INTEGRATED;
    FAILED;
}


/* ===================================================== */
/* MASTER DATA */
/* ===================================================== */

entity Clients : cuid, managed {

    @title: 'Code client'
    customerCode : String(20);

    @title: 'Nom du client'
    name : String(150);

    @title: 'Adresse'
    address : String(255);

    @title: 'Ville'
    city : String(100);

    @title: 'E-mail'
    email : String(100);

    @title: 'Téléphone'
    phone : String(30);

}


entity Materials : cuid, managed {

    @title: 'Code matériau'
    materialCode : String(40);

    @title: 'Description'
    description : String(255);

    @title: 'Unité'
    unitOfMeasure : String(10);

}


entity Categories : cuid, managed {

    @title: 'Nom de la catégorie'
    name : String(100);

    @title: 'Type'
    type : CategoryType;

    @title: 'Description'
    description : String(255);

}

entity Vehicles : cuid {
    registrationNumber : String(30);
    type               : String(50);
    capacity           : Integer;
    status             : String(30);
    available          : Boolean default true;
}

entity Drivers : cuid {
    firstName : String(100);
    lastName  : String(100);
    phone     : String(30);
    available : Boolean default true;
}

entity CollectionPoints : cuid {
    label     : String(150);
    address   : String(255);
    city      : String(100);
    latitude  : Decimal(9, 6);
    longitude : Decimal(9, 6);
    client    : Association to Clients;
}



/* ===================================================== */
/* RESOURCES */
/* ===================================================== */

entity HumanResources : cuid, managed {

    @title: 'Matricule'
    employeeCode : String(30);

    @title: 'Nom complet'
    fullName : String(150);

    @title: 'Catégorie'
    category : Association to Categories;

    @title: 'Disponibilité'
    status : AvailabilityStatus;

}


entity MaterialResources : cuid, managed {

    @title: 'Code équipement'
    equipmentCode : String(30);

    @title: 'Équipement'
    name : String(150);

    @title: 'Catégorie'
    category : Association to Categories;

    @title: 'Disponibilité'
    status : AvailabilityStatus;

}


/* ===================================================== */
/* TOURS */
/* ===================================================== */

entity Tours : cuid, managed {

    @title: 'N° tournée'
    tourNumber : String(30) not null;

    @title: 'Date de collecte'
    collectionDate : Date not null;

    @title: 'Client'
    client : Association to Clients not null;

    @title: 'Matériau'
    material : Association to Materials not null;

    @title: 'Quantité'
    quantity : Decimal(15,3) not null;

    @title: 'Unité'
    unitOfMeasure : String(10) not null;

    @title: 'Ressource humaine'
    assignedHumanResource : Association to HumanResources;

    @title: 'Ressource matérielle'
    assignedMaterialResource : Association to MaterialResources;
    
    @title: 'Statut'
    status : TourStatus default 'CREATED';

    @title: 'Remarques'
    remarks : String(500);

}


/* ===================================================== */
/* ROADMAPS */
/* ===================================================== */

entity RoadMaps : cuid, managed {

    @title: 'N° feuille de route'
    roadmapNumber : String(30);

    @title: 'Client'
    client : Association to Clients;

    @title: 'Mois'
    month : Integer;

    @title: 'Année'
    year : Integer;

    @title: 'Statut'
    status : RoadMapStatus;

    @title: 'Statut d’intégration'
    integrationStatus : IntegrationStatus default 'PENDING';

    @title: 'Commande SAP'
    sapSalesOrder : String(20);

    @title: 'Date d’intégration'
    integrationDate : Timestamp;

    @title: 'Message d’intégration'
    integrationMessage : String(500);

}


/* ===================================================== */
/* DECISION HISTORY                                      */
/* ===================================================== */

entity DecisionHistories : cuid {
    decision     : String(20); // ACCEPTED | REJECTED
    reason       : LargeString;
    decisionDate : Timestamp @cds.on.insert: $now;
    decidedBy    : Association to Users;
    tour         : Association to Tours;
}


/* ===================================================== */
/* ANALYTICS VIEWS FOR OVP DASHBOARD                     */
/* ===================================================== */

entity TourStatusAnalytics as select from Tours {
    key status as status,
        count(1) as total : Integer,
        case
            when status = 'VALIDATED' then 3
            when status = 'REJECTED' then 1
            else 2
        end as criticality : Integer
}
group by status;

entity RoadmapStatusAnalytics as select from RoadMaps {
    key status as status,
        count(1) as total : Integer,
        case
            when status = 'VALIDATED' then 3
            when status = 'ACTIVE' then 3
            when status = 'COMPLETED' then 3
            when status = 'REJECTED' then 1
            when status = 'CANCELLED' then 1
            else 2
        end as criticality : Integer
}
group by status;


/* ===================================================== */
/* ASSIGNMENTS */
/* ===================================================== */

entity RoadMapTourAssignments : managed {

    key roadMap : Association to RoadMaps;

    key tour : Association to Tours;

}