import { DesignStatus } from "../../Data/data-catalog-list/data-model/shared/Model/design-status.enum";

export interface DataVersion {
    dataVersionId: string;
    dataReferenceId: string;
    referenceType: string;
    organizationId: string;
    catalogueId: string;
    attachedProject: string;
    mostResentParent: string;
    parentList: string[];
    hierarchy: number;
    description: string | null;
    parentVersionId: string | null;
    version: string;
    classifications: any[];
    tags: string[];
    sourceTypes: any[];
    modelType: string;
    activeSwitch: DesignStatus;
    isActiveVersion: boolean | null;
    isBaseVersion: boolean;
    isDefaultVersion: boolean;
    ticketId: string | null;
    bugList: any[];
    featureList: any[];
    improvements: any[];
    assignee: string | null;
    createdAt: number;
    updatedAt: number;
    updatedBy: {
        name: string;
        avatar: string;
    }
    createdBy: {
        uid: string;
        name: string;
        avatar: string;
    }   
    updatedDate: string;
    createdDate: string;
    versionNumber: string;
    etagVersion: number;
    modifiedBy: {
        uid: string;
        name: string;
        avatar: string;
    }
}
