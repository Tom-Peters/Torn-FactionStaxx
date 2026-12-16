 // Read only official public faction endpoints with the current member's own key.
 const fsLiveReads={score:{at:0,value:null},chain:{at:0,value:null},roster:{at:0,value:null},friendly:{at:0,value:null}};
 let fsLiveScope='',fsLiveVisible=false;
 const fsLiveInFlight=new Map();
