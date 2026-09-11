import {Component,ErrorInfo,ReactNode} from 'react';

type Props={children:ReactNode};
type State={failed:boolean};

export default class AppErrorBoundary extends Component<Props,State>{
  state:State={failed:false};

  static getDerivedStateFromError():State{return{failed:true}}

  componentDidCatch(error:Error,details:ErrorInfo){
    console.error('Formwise recovered from a rendering error.',error,details);
  }

  render(){
    if(!this.state.failed)return this.props.children;
    return <div className="fatal-state" role="alert"><div><span aria-hidden="true">!</span><p className="eyebrow">RECOVERY MODE</p><h1>Formwise could not show this page.</h1><p>Your saved data has not been deleted. Reload the app first; if the problem continues, open Settings and restore a verified backup.</p><div><button className="primary" onClick={()=>window.location.reload()}>Reload app</button><button className="secondary" onClick={()=>{window.location.hash='#/settings';window.location.reload()}}>Open Settings</button></div></div></div>;
  }
}
