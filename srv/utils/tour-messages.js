module.exports = {
    REQUIRED_COLLECTION_DATE: {
        code: 'TOUR_COLLECTION_DATE_REQUIRED',
        message: 'La date de collecte est obligatoire pour créer une tournée.',
        target: 'collectionDate'
    },

    INVALID_COLLECTION_DATE: {
        code: 'TOUR_COLLECTION_DATE_INVALID',
        message: 'La date de collecte ne peut pas être antérieure à la date du jour.',
        target: 'collectionDate'
    },

    REQUIRED_CLIENT: {
        code: 'TOUR_CLIENT_REQUIRED',
        message: 'Veuillez sélectionner un client depuis la liste des clients existants.',
        target: 'client_ID'
    },

    CLIENT_NOT_FOUND: {
        code: 'TOUR_CLIENT_NOT_FOUND',
        message: 'Le client sélectionné n’existe pas dans la base de données.',
        target: 'client_ID'
    },

    REQUIRED_MATERIAL: {
        code: 'TOUR_MATERIAL_REQUIRED',
        message: 'Veuillez sélectionner un matériau depuis la liste des matériaux existants.',
        target: 'material_ID'
    },

    MATERIAL_NOT_FOUND: {
        code: 'TOUR_MATERIAL_NOT_FOUND',
        message: 'Le matériau sélectionné n’existe pas dans la base de données.',
        target: 'material_ID'
    },

    REQUIRED_QUANTITY: {
        code: 'TOUR_QUANTITY_REQUIRED',
        message: 'La quantité à collecter est obligatoire.',
        target: 'quantity'
    },

    INVALID_QUANTITY: {
        code: 'TOUR_QUANTITY_INVALID',
        message: 'La quantité à collecter doit être strictement supérieure à zéro.',
        target: 'quantity'
    },

    REQUIRED_UNIT: {
        code: 'TOUR_UNIT_REQUIRED',
        message: 'L’unité de mesure est obligatoire pour la quantité saisie.',
        target: 'unitOfMeasure'
    },

    INVALID_INITIAL_STATUS: {
        code: 'TOUR_INVALID_INITIAL_STATUS',
        message: 'Une nouvelle tournée doit toujours être créée avec le statut CREATED.',
        target: 'status'
    },

    STATUS_NOT_FOUND: {
        code: 'TOUR_STATUS_NOT_FOUND',
        message: 'Le statut de la tournée n’existe pas dans la table des statuts autorisés.',
        target: 'status'
    },

    STATUS_NOT_ALLOWED_AT_CREATION: {
        code: 'TOUR_STATUS_NOT_ALLOWED_AT_CREATION',
        message: 'Ce statut ne peut pas être utilisé lors de la création d’une tournée.',
        target: 'status'
    },

    TOUR_ALREADY_EXISTS: {
        code: 'TOUR_ALREADY_EXISTS',
        message: 'Une tournée existe déjà pour ce client, ce matériau et cette date de collecte.',
        target: 'collectionDate'
    },

    HUMAN_RESOURCE_NOT_FOUND: {
        code: 'TOUR_HUMAN_RESOURCE_NOT_FOUND',
        message: 'La ressource humaine sélectionnée n’existe pas dans la base de données.',
        target: 'assignedHumanResource_ID'
    },

    HUMAN_RESOURCE_NOT_AVAILABLE: {
        code: 'TOUR_HUMAN_RESOURCE_NOT_AVAILABLE',
        message: 'La ressource humaine sélectionnée n’est pas disponible.',
        target: 'assignedHumanResource_ID'
    },

    MATERIAL_RESOURCE_NOT_FOUND: {
        code: 'TOUR_MATERIAL_RESOURCE_NOT_FOUND',
        message: 'La ressource matérielle sélectionnée n’existe pas dans la base de données.',
        target: 'assignedMaterialResource_ID'
    },

    MATERIAL_RESOURCE_NOT_AVAILABLE: {
        code: 'TOUR_MATERIAL_RESOURCE_NOT_AVAILABLE',
        message: 'La ressource matérielle sélectionnée n’est pas disponible.',
        target: 'assignedMaterialResource_ID'
    }
};