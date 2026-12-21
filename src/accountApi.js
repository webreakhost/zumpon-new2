import {api} from './httpApi.js';
export function accountRequest(action,body={}){return api('auth/'+action,action==='me'?'GET':'POST',body)}
