const cds = require('@sap/cds');
const Errors = require('../utils/errors');

const TOUR_STATUS = {
    CREATED: 'CREATED',
    VALIDATED: 'VALIDATED',
    ASSIGNED: 'ASSIGNED',
    COMPLETED: 'COMPLETED',
    CANCELLED: 'CANCELLED'
};

const RESOURCE_STATUS = {
    AVAILABLE: 'AVAILABLE',
    RESERVED: 'RESERVED',
    UNAVAILABLE: 'UNAVAILABLE'
};

const STATUS_CRITICALITY = {
    CREATED: 2,     // Orange / Critical
    VALIDATED: 3,   // Green / Positive
    ASSIGNED: 3,    // Green / Positive
    COMPLETED: 3,   // Green / Positive
    CANCELLED: 1    // Red / Negative
};

const CLOSED_STATUSES = [
    TOUR_STATUS.VALIDATED,
    TOUR_STATUS.ASSIGNED,
    TOUR_STATUS.COMPLETED,
    TOUR_STATUS.CANCELLED
];

module.exports = function registerToursHandler(service) {
    const {
        Tours,
        Clients,
        Materials,
        HumanResources,
        MaterialResources
    } = service.entities;

    function isEmpty(value) {
        return value === undefined || value === null || value === '';
    }

    function isPastDate(dateValue) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const inputDate = new Date(dateValue);
        inputDate.setHours(0, 0, 0, 0);

        return inputDate < today;
    }

    async function generateTourNumber(tx) {
        const year = new Date().getFullYear();

        for (let attempt = 0; attempt < 10; attempt++) {
            const random = Math.floor(100000 + Math.random() * 900000);
            const tourNumber = `TOUR-${year}-${random}`;

            const existing = await tx.run(
                SELECT.one
                    .from(Tours)
                    .where({ tourNumber })
            );

            if (!existing) {
                return tourNumber;
            }
        }

        return `TOUR-${year}-${Date.now()}`;
    }

    async function applyDefaultValues(req, tx) {
        const data = req.data;

        if (isEmpty(data.tourNumber)) {
            data.tourNumber = await generateTourNumber(tx);
        }

        if (isEmpty(data.status)) {
            data.status = TOUR_STATUS.CREATED;
        }
    }

    function enrichTour(tour) {
        if (!tour) return;

        const status = tour.status || TOUR_STATUS.CREATED;

        tour.statusCriticality = STATUS_CRITICALITY[status] ?? 0;
        tour.canEdit = !CLOSED_STATUSES.includes(status);
        tour.canDelete = !CLOSED_STATUSES.includes(status);
    }

    async function validateClient(req, tx, clientId) {
        if (isEmpty(clientId)) {
            return Errors.badRequest(
                req,
                'TOUR_CLIENT_REQUIRED',
                'Veuillez sélectionner un client depuis la liste des clients existants.',
                'client_ID'
            );
        }

        const client = await tx.run(
            SELECT.one
                .from(Clients)
                .where({ ID: clientId })
        );

        if (!client) {
            return Errors.notFound(
                req,
                'TOUR_CLIENT_NOT_FOUND',
                'Le client sélectionné n’existe pas dans la base de données.',
                'client_ID'
            );
        }

        return client;
    }

    async function validateMaterial(req, tx, materialId) {
        if (isEmpty(materialId)) {
            return Errors.badRequest(
                req,
                'TOUR_MATERIAL_REQUIRED',
                'Veuillez sélectionner un matériau depuis la liste des matériaux existants.',
                'material_ID'
            );
        }

        const material = await tx.run(
            SELECT.one
                .from(Materials)
                .where({ ID: materialId })
        );

        if (!material) {
            return Errors.notFound(
                req,
                'TOUR_MATERIAL_NOT_FOUND',
                'Le matériau sélectionné n’existe pas dans la base de données.',
                'material_ID'
            );
        }

        return material;
    }

    async function validateHumanResource(req, tx, humanResourceId) {
        if (isEmpty(humanResourceId)) {
            return null;
        }

        const humanResource = await tx.run(
            SELECT.one
                .from(HumanResources)
                .where({ ID: humanResourceId })
        );

        if (!humanResource) {
            return Errors.notFound(
                req,
                'TOUR_HUMAN_RESOURCE_NOT_FOUND',
                'La ressource humaine sélectionnée n’existe pas dans la base de données.',
                'assignedHumanResource_ID'
            );
        }

        if (humanResource.status !== RESOURCE_STATUS.AVAILABLE) {
            return Errors.conflict(
                req,
                'TOUR_HUMAN_RESOURCE_NOT_AVAILABLE',
                `La ressource humaine "${humanResource.fullName}" est actuellement au statut "${humanResource.status}". Veuillez choisir une ressource disponible.`,
                'assignedHumanResource_ID'
            );
        }

        return humanResource;
    }

    async function validateMaterialResource(req, tx, materialResourceId) {
        if (isEmpty(materialResourceId)) {
            return null;
        }

        const materialResource = await tx.run(
            SELECT.one
                .from(MaterialResources)
                .where({ ID: materialResourceId })
        );

        if (!materialResource) {
            return Errors.notFound(
                req,
                'TOUR_MATERIAL_RESOURCE_NOT_FOUND',
                'La ressource matérielle sélectionnée n’existe pas dans la base de données.',
                'assignedMaterialResource_ID'
            );
        }

        if (materialResource.status !== RESOURCE_STATUS.AVAILABLE) {
            return Errors.conflict(
                req,
                'TOUR_MATERIAL_RESOURCE_NOT_AVAILABLE',
                `La ressource matérielle "${materialResource.name}" est actuellement au statut "${materialResource.status}". Veuillez choisir une ressource disponible.`,
                'assignedMaterialResource_ID'
            );
        }

        return materialResource;
    }

    async function validateDuplicateTour(req, tx, data, client, material) {
        const existingTour = await tx.run(
            SELECT.one
                .from(Tours)
                .where({
                    collectionDate: data.collectionDate,
                    client_ID: data.client_ID,
                    material_ID: data.material_ID
                })
        );

        if (existingTour) {
            return Errors.conflict(
                req,
                'TOUR_ALREADY_EXISTS',
                'Une tournée existe déjà pour ce client, ce matériau et cette date de collecte.',
                'collectionDate',
                [
                    {
                        code: 'TOUR_DUPLICATE_DETAIL',
                        message: `Une tournée existe déjà pour le client "${client.name}", le matériau "${material.description}" et la date "${data.collectionDate}".`
                    }
                ]
            );
        }
    }

    async function validateTourCreation(req, tx) {
        const data = req.data;

        if (data.status !== TOUR_STATUS.CREATED) {
            return Errors.badRequest(
                req,
                'TOUR_INVALID_INITIAL_STATUS',
                'Une nouvelle tournée doit toujours être créée avec le statut CREATED.',
                'status',
                [
                    {
                        code: 'TOUR_INITIAL_STATUS_DETAIL',
                        message: `Le statut reçu est "${data.status}". Le seul statut autorisé à la création est "CREATED".`
                    }
                ]
            );
        }

        if (isEmpty(data.collectionDate)) {
            return Errors.badRequest(
                req,
                'TOUR_COLLECTION_DATE_REQUIRED',
                'La date de collecte est obligatoire pour créer une tournée.',
                'collectionDate'
            );
        }

        if (isPastDate(data.collectionDate)) {
            return Errors.badRequest(
                req,
                'TOUR_COLLECTION_DATE_INVALID',
                'La date de collecte ne peut pas être antérieure à la date du jour.',
                'collectionDate'
            );
        }

        if (isEmpty(data.quantity)) {
            return Errors.badRequest(
                req,
                'TOUR_QUANTITY_REQUIRED',
                'La quantité à collecter est obligatoire.',
                'quantity'
            );
        }

        if (Number(data.quantity) <= 0) {
            return Errors.badRequest(
                req,
                'TOUR_QUANTITY_INVALID',
                'La quantité à collecter doit être strictement supérieure à zéro.',
                'quantity'
            );
        }

        if (isEmpty(data.unitOfMeasure)) {
            return Errors.badRequest(
                req,
                'TOUR_UNIT_REQUIRED',
                'L’unité de mesure est obligatoire pour la quantité saisie.',
                'unitOfMeasure'
            );
        }

        const client = await validateClient(req, tx, data.client_ID);
        const material = await validateMaterial(req, tx, data.material_ID);

        await validateDuplicateTour(req, tx, data, client, material);

        await validateHumanResource(req, tx, data.assignedHumanResource_ID);
        await validateMaterialResource(req, tx, data.assignedMaterialResource_ID);
    }

    async function reserveSelectedResources(req, tx, data) {
        if (data.assignedHumanResource_ID) {
            await tx.run(
                UPDATE(HumanResources)
                    .set({ status: RESOURCE_STATUS.RESERVED })
                    .where({ ID: data.assignedHumanResource_ID })
            );
        }

        if (data.assignedMaterialResource_ID) {
            await tx.run(
                UPDATE(MaterialResources)
                    .set({ status: RESOURCE_STATUS.RESERVED })
                    .where({ ID: data.assignedMaterialResource_ID })
            );
        }
    }

    /* ===================================================== */
    /* DRAFT CREATION DEFAULTS */
    /* ===================================================== */

    service.before('NEW', Tours, async (req) => {
        const tx = cds.tx(req);
        await applyDefaultValues(req, tx);
    });

    /* ===================================================== */
    /* NON-DRAFT CREATE SUPPORT */
    /* ===================================================== */

    service.before('CREATE', Tours, async (req) => {
        const tx = cds.tx(req);

        await applyDefaultValues(req, tx);
        await validateTourCreation(req, tx);

        req._isTourCreation = true;
    });

    service.after('CREATE', Tours, async (data, req) => {
        if (!req._isTourCreation) return;

        const tx = cds.tx(req);
        await reserveSelectedResources(req, tx, data);
    });

    /* ===================================================== */
    /* DRAFT SAVE VALIDATION */
    /* ===================================================== */

    service.before('SAVE', Tours, async (req) => {
        const tx = cds.tx(req);

        await applyDefaultValues(req, tx);

        const existingActiveTour = await tx.run(
            SELECT.one
                .from(Tours)
                .where({ ID: req.data.ID })
        );

        const isCreation = !existingActiveTour;

        if (!isCreation) {
            return;
        }

        await validateTourCreation(req, tx);

        req._isTourCreation = true;
    });

    service.after('SAVE', Tours, async (data, req) => {
        if (!req._isTourCreation) return;

        const tx = cds.tx(req);
        await reserveSelectedResources(req, tx, data);
    });

    /* ===================================================== */
    /* READ ENRICHMENT */
    /* ===================================================== */

    service.after('READ', Tours, (data) => {
        const rows = Array.isArray(data) ? data : [data];
        rows.forEach(enrichTour);
    });
};