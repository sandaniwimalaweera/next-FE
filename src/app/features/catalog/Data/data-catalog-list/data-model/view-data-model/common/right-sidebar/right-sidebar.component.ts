import { Component, Input, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProjectService } from '@app/features/project/services/project.service';
import { UserService } from '@app/shared/services/public-service/user.service';
import { ProjectMember } from '@app/features/project/models/projectMember.interface';
import { BulkUserAvatar } from '@app/features/activity-stream/shared/model/activity-stream.interface';
import { ISource } from '@app/features/catalog/shared/model/ISource.interface';

interface Owner {
  id: string;
  name: string;
  email: string;
  avatar: string;
}

@Component({
  selector: 'xapi-right-sidebar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './right-sidebar.component.html',
  styleUrl: './right-sidebar.component.scss'
})
export class RightSidebarComponent implements OnInit {
  @Input() dataModel: ISource | null = null;
  @Input() projectId: string = '';

  businessOwners = signal<Owner[]>([]);
  technicalOwners = signal<Owner[]>([]);
  projectMembers = signal<ProjectMember[]>([]);
  isLoading = signal<boolean>(false);
  defaultAvatar = 'assets/images/users/default-user.png';

  // Mock data for created/modified info
  createdOn = '13/Feb/2023 9:41 AM';
  createdBy = { name: 'Robby Nickey', avatar: 'assets/images/users/default-user.png' };
  lastSavedOn = '13/Feb/2023 9:41 AM';
  lastSavedBy = { name: 'Robby Nickey', avatar: 'assets/images/users/default-user.png' };

  constructor(
    private projectService: ProjectService,
    private userService: UserService
  ) {}

  ngOnInit(): void {
    if (this.dataModel) {
      this.loadOwnerDetails();
    } else {
      // Load demo data for testing
      this.loadDemoData();
    }
  }

  private loadDemoData(): void {
    // Mock technical owners data from the image
    this.technicalOwners.set([
      {
        id: 'user1',
        name: 'johnsebastian',
        email: 'johnsebastian@x-venture.io',
        avatar: ''
      },
      {
        id: 'user2', 
        name: 'dianarussel',
        email: 'diana.r@x-venture.io',
        avatar: ''
      },
      {
        id: 'user3',
        name: 'johnsebastian',
        email: 'johnsebastian@x-venture.io', 
        avatar: ''
      }
    ]);
  }

  private loadOwnerDetails(): void {
    if (!this.dataModel) return;

    this.isLoading.set(true);
    
    // Load project members first
    this.loadProjectMembers().then(() => {
      this.loadBusinessOwners();
      this.loadTechnicalOwners();
      this.isLoading.set(false);
    });
  }

  private async loadProjectMembers(): Promise<void> {
    if (!this.projectId) return;

    try {
      const response = await this.projectService.getAllMemberFromProject(this.projectId, 0, 99).toPromise();
      if (response?.content) {
        this.projectMembers.set(response.content);
      }
    } catch (error) {
      console.error('Error loading project members:', error);
    }
  }

  private loadBusinessOwners(): void {
    if (!this.dataModel?.businessOwners?.length) return;

    const owners = this.dataModel.businessOwners.map(ownerId => {
      const member = this.projectMembers().find(m => m.uniqueIdentifier === ownerId);
      return {
        id: ownerId,
        name: member?.resourceIdentifier?.userName || 'Unknown User',
        email: member?.resourceIdentifier?.emailAddress || '',
        avatar: member?.resourceIdentifier?.profilePicture || this.defaultAvatar
      };
    });

    this.businessOwners.set(owners);
  }

  private loadTechnicalOwners(): void {
    if (!this.dataModel?.technicalOwners?.length) return;

    const owners = this.dataModel.technicalOwners.map(ownerId => {
      const member = this.projectMembers().find(m => m.uniqueIdentifier === ownerId);
      return {
        id: ownerId,
        name: member?.resourceIdentifier?.userName || 'Unknown User',
        email: member?.resourceIdentifier?.emailAddress || '',
        avatar: member?.resourceIdentifier?.profilePicture || this.defaultAvatar
      };
    });

    this.technicalOwners.set(owners);
  }

  onAddBusinessOwner(): void {
    // TODO: Implement add business owner functionality
    console.log('Add business owner clicked');
  }

  onAddTechnicalOwner(): void {
    // TODO: Implement add technical owner functionality
    console.log('Add technical owner clicked');
  }

  onRemoveOwner(ownerId: string, type: 'business' | 'technical'): void {
    if (type === 'business') {
      const currentOwners = this.businessOwners();
      this.businessOwners.set(currentOwners.filter(owner => owner.id !== ownerId));
    } else {
      const currentOwners = this.technicalOwners();
      this.technicalOwners.set(currentOwners.filter(owner => owner.id !== ownerId));
    }
  }

  getUserInitials(name: string): string {
    return name
      .split(' ')
      .map(n => n.charAt(0))
      .join('')
      .toUpperCase()
      .substring(0, 2);
  }
}
