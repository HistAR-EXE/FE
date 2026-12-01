type Identity={id:string;displayName:string;avatarUrl:string|null}
/** A profile response can update only the identity of its own signed-in account. */
export function profileIdentityPatch(user:Identity|null,profile:Identity|null){
 if(!user||!profile||user.id!==profile.id||(user.avatarUrl===profile.avatarUrl&&user.displayName===profile.displayName))return null
 return {displayName:profile.displayName,avatarUrl:profile.avatarUrl}
}
