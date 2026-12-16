 // Personal combat enhancements. No leadership endpoints, shared keys or automatic attacks.
 const fsCombatRows=new Map(),fsFFBadges=new Map(),fsFFCache=new Map(),fsNativeOrders=new Map(),fsNativeClockRows=new Map();
 let fsNativePaintAt=0,fsNativeReleaseClock=null;
 let fsFFOwner=null,fsFFBusy=false,fsFFNext=0,fsFFRegistrationAt=0,fsFFError='',fsNativeFilter='all',fsNativeSort='ready',fsNativeBar=null,fsCombatEpoch=0;
