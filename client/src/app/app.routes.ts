import { Routes } from '@angular/router';
import { Home } from './home/home';
import { Register } from './register/register';
import { Login } from './login/login';
import { Dashboard } from './dashboard/dashboard';
import { Study } from './study/study';
import { TestHistoryComponent } from './test-history/test-history';
import { LeaderboardComponent } from './leaderboard/leaderboard';
import { TestSelection } from './test-selection/test-selection';
import { JambTest } from './jamb-test/jamb-test';
import { WaecTest } from './waec-test/waec-test';
import { NecoTest } from './neco-test/neco-test';
import { TestResults } from './test-results/test-results';
import { QuestionUpload } from './question-upload/question-upload';
import { ProfileComponent } from './profile/profile';
import { authGuard } from './shared/guards/auth.guard';

export const routes: Routes = [
    {path: '', component: Home, title: 'Ace all your external exams'},
    {path: 'register', component: Register, title: 'Register'},
    {path: 'login', component: Login, title: 'Login'},
    {path: 'dashboard', component: Dashboard, title: 'Dashboard', canActivate: [authGuard]},
    {path: 'profile', component: ProfileComponent, title: 'My Profile', canActivate: [authGuard]},
    {path: 'study', component: Study, title: 'Study Mode', canActivate: [authGuard]},
    {path: 'test-history', component: TestHistoryComponent, title: 'Test History', canActivate: [authGuard]},
    {path: 'leaderboard', component: LeaderboardComponent, title: 'Leaderboard', canActivate: [authGuard]},
    {path: 'test-selection', component: TestSelection, title: 'Take a Test', canActivate: [authGuard]},
    {path: 'test/jamb', component: JambTest, title: 'JAMB CBT Practice Test', canActivate: [authGuard]},
    {path: 'test/waec', component: WaecTest, title: 'WAEC Practice Test', canActivate: [authGuard]},
    {path: 'test/neco', component: NecoTest, title: 'NECO Practice Test', canActivate: [authGuard]},
    {path: 'test-results', component: TestResults, title: 'Test Results', canActivate: [authGuard]},
    {path: 'admin', children: [
        {path: 'question-upload', component: QuestionUpload, title: 'Upload Questions', canActivate: [authGuard]}
    ]}
];

 